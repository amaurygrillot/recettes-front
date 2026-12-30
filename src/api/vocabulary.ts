import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminKeys } from './adminKeys'
import { api } from './client'
import { requestFailureOf } from './failure'
import { listKeys } from './listKeys'
import { recipeKeys } from './recipes'
import { referenceDataKeys } from './referenceData'
import { rereadAdministration } from './rereadAdministration'
import { unwrap, unwrapEmpty } from './unwrap'

/** The words every recipe is written with. Everybody reads them (`referenceData.ts`), an administrator writes them. */
export type WordKind = 'categories' | 'tags' | 'units'

/** How many recipes use each word, by id; a word that none uses is absent. */
export function useVocabularyUsage() {
  return useQuery({
    queryKey: adminKeys.vocabularyUsage,
    queryFn: ({ signal }) => unwrap(api.GET('/admin/vocabulary/usage', { signal })),
  })
}

/**
 * A word as it is sent. The server replaces the whole of it: what the page does not show (`hidden`) has to be sent
 * back as it was. A field the kind does not have is left out.
 */
export interface WordRequest {
  kind: WordKind
  /** Absent for a new word. */
  id: string | undefined
  name: string
  parentCategoryId?: string | undefined
  abbreviation?: string | undefined
  hidden?: boolean | undefined
}

async function save({
  kind,
  id,
  name,
  parentCategoryId,
  abbreviation,
  hidden,
}: WordRequest): Promise<void> {
  const params = { path: { id: id ?? '' } }
  switch (kind) {
    case 'categories': {
      const body = { name, ...(parentCategoryId !== undefined && { parentCategoryId }) }
      await unwrap(
        id === undefined
          ? api.POST('/categories', { body })
          : api.PUT('/categories/{id}', { params, body }),
      )
      return
    }
    case 'tags':
      await unwrap(
        id === undefined
          ? api.POST('/tags', { body: { name } })
          : api.PUT('/tags/{id}', { params, body: { name } }),
      )
      return
    case 'units': {
      const body = {
        name,
        ...(abbreviation !== undefined && { abbreviation }),
        ...(hidden !== undefined && { hidden }),
      }
      await unwrap(
        id === undefined ? api.POST('/units', { body }) : api.PUT('/units/{id}', { params, body }),
      )
    }
  }
}

function remove({ kind, id }: { kind: WordKind; id: string }): Promise<void> {
  const params = { path: { id } }
  switch (kind) {
    case 'categories':
      return unwrapEmpty(api.DELETE('/categories/{id}', { params }))
    case 'tags':
      return unwrapEmpty(api.DELETE('/tags/{id}', { params }))
    case 'units':
      return unwrapEmpty(api.DELETE('/units/{id}', { params }))
  }
}

/** The words, the recipes that carry them and the counts are read again. */
function useVocabularyReread() {
  const queryClient = useQueryClient()
  return (kind: WordKind) => {
    void queryClient.invalidateQueries({ queryKey: referenceDataKeys[kind] })
    void queryClient.invalidateQueries({ queryKey: recipeKeys.all })
    void queryClient.invalidateQueries({ queryKey: listKeys.all })
    rereadAdministration(queryClient)
  }
}

export function useSaveWord() {
  const reread = useVocabularyReread()
  return useMutation({
    mutationFn: save,
    onSuccess: (_nothing, { kind }) => {
      reread(kind)
    },
    onError: (error, { kind }) => {
      // Deleted by somebody else: the page still shows it.
      if (requestFailureOf(error).kind === 'not-found') reread(kind)
    },
  })
}

export function useDeleteWord() {
  const reread = useVocabularyReread()
  return useMutation({
    mutationFn: remove,
    onSuccess: (_nothing, { kind }) => {
      reread(kind)
    },
  })
}
