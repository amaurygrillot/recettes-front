import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { signInAsMember, useListsBackend } from '../../app/listsBackend.testkit'
import { aList } from '../../test/fakeLists'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { findCard, renderList } from './list.testkit'

const NOEL = aList({ id: 'l-noel', name: 'Noël', emoji: '🎄', recipeCount: 3 })

beforeEach(() => {
  installMatchMedia(390)
  signInAsMember()
})

afterEach(() => {
  removeMatchMedia()
  window.localStorage.clear()
})

const cardButton = (recipe: string) =>
  screen.getByRole('button', { name: `Ajouter ${recipe} à une liste` })

async function openFrom(recipe: string) {
  const user = userEvent.setup()
  renderList()
  await findCard(recipe)
  await user.click(cardButton(recipe))
  const box = await screen.findByRole('checkbox', { name: 'Noël, 3 recettes' })
  return { user, box }
}

describe('ListScreen: « Ajouter à une liste » from a card of the open list', () => {
  it('keeps the card while the sheet is open, then takes it off, says it and moves on', async () => {
    useListsBackend([NOEL])
    const { user, box } = await openFrom('Recette 1')

    await user.click(box)
    await screen.findByRole('checkbox', { name: 'Noël, 2 recettes' })
    expect(screen.getByRole('link', { name: 'Recette 1', hidden: true })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Terminé' }))

    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Recette 1' })).not.toBeInTheDocument()
    })
    expect(screen.getByText('Recette 1 retirée de Noël. Il reste 2 recettes.')).toBeInTheDocument()
    expect(screen.getByText('2 recettes')).toBeVisible()
    await waitFor(() => {
      expect(cardButton('Recette 2')).toHaveFocus()
    })
  })

  it('keeps everything as it was when the list is ticked again before closing', async () => {
    useListsBackend([NOEL])
    const { user, box } = await openFrom('Recette 1')

    await user.click(box)
    await user.click(await screen.findByRole('checkbox', { name: 'Noël, 2 recettes' }))
    await screen.findByRole('checkbox', { name: 'Noël, 3 recettes' })
    await user.click(screen.getByRole('button', { name: 'Terminé' }))

    await waitFor(() => {
      expect(cardButton('Recette 1')).toHaveFocus()
    })
    expect(screen.queryByText(/retirée de Noël\. Il reste/)).not.toBeInTheDocument()
  })

  it('shows no such button while the list is managed', async () => {
    useListsBackend([NOEL])
    const user = userEvent.setup()
    renderList()
    await findCard('Recette 1')

    await user.click(screen.getByRole('button', { name: 'Actions sur la liste' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Gérer la liste' }))
    await screen.findByRole('button', { name: 'Retirer Recette 1' })

    expect(screen.queryByRole('button', { name: /à une liste$/ })).not.toBeInTheDocument()
  })
})
