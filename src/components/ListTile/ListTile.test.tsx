import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { ListTile, type ListTileProps } from './ListTile'

function renderTile(overrides: Partial<ListTileProps> = {}) {
  return render(
    <MemoryRouter>
      <ListTile
        to="/mes-listes/l-1"
        name="Noël"
        emoji="🎄"
        recipeCount={12}
        photo={{ status: 'none' }}
        mosaic={[]}
        {...overrides}
      />
    </MemoryRouter>,
  )
}

const mosaicOf = (...urls: string[]) => urls.map((url) => ({ url }))

/** The pictures of the tile (the emoji drawings are « presentation » images too: only these have a photo address). */
function photos(container: HTMLElement) {
  return container.querySelectorAll('img[src^="blob:"], img[src*="/media/"]')
}

describe('ListTile', () => {
  it.each([
    [12, 'Noël, 12 recettes'],
    [1, 'Noël, 1 recette'],
    [0, 'Noël, aucune recette'],
  ])('is one link whose name says the count (%i recipe(s))', (recipeCount, name) => {
    renderTile({ recipeCount })

    expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/mes-listes/l-1')
  })

  it('shows the emoji large when there is no photo and no recipe photo', () => {
    const { container } = renderTile()

    expect(container.querySelector('img[src="/twemoji/1f384.svg"]')).toBeInTheDocument()
    expect(photos(container)).toHaveLength(0)
  })

  it('shows the photos of the recipes, up to four, when the list has no photo of its own', () => {
    const mosaic = mosaicOf('/media/a', '/media/b', '/media/c', '/media/d')
    const { container } = renderTile({ mosaic })

    expect(photos(container)).toHaveLength(4)
  })

  it.each([1, 2, 3])('draws a mosaic of %i photo(s)', (count) => {
    const { container } = renderTile({
      mosaic: mosaicOf('/media/a', '/media/b', '/media/c').slice(0, count),
    })

    expect(photos(container)).toHaveLength(count)
  })

  it('shows the list’s own photo before the mosaic', () => {
    const { container } = renderTile({
      photo: { status: 'ready', url: 'blob:own' },
      mosaic: mosaicOf('/media/a', '/media/b'),
    })

    expect(photos(container)).toHaveLength(1)
    expect(photos(container)[0]).toHaveAttribute('src', 'blob:own')
  })

  it('waits for its own photo with a placeholder, never showing the mosaic first', () => {
    const { container } = renderTile({ photo: { status: 'loading' }, mosaic: mosaicOf('/media/a') })

    expect(photos(container)).toHaveLength(0)
    expect(container.querySelector('img[src="/twemoji/1f384.svg"]')).toBeInTheDocument()
  })

  it.each([
    ['the mosaic when a recipe has a photo', mosaicOf('/media/a'), 1],
    ['the emoji otherwise', [], 0],
  ])('falls back to %s when its own photo failed', (_name, mosaic, shown) => {
    const { container } = renderTile({ photo: { status: 'failed' }, mosaic })

    expect(photos(container)).toHaveLength(shown)
  })

  it('drops the badge with a photo that cannot be displayed, when only the emoji is left', () => {
    const { container } = renderTile({ photo: { status: 'ready', url: 'blob:own' } })
    const photo = container.querySelector('img[src="blob:own"]')
    if (photo === null) throw new Error('No picture')

    fireEvent.error(photo)

    expect(container.querySelectorAll('img[src="/twemoji/1f384.svg"]')).toHaveLength(1)
    expect(photos(container)).toHaveLength(0)
  })

  it('gives a new picture its chance after another one failed in the same place', () => {
    const tile = (url: string) => (
      <MemoryRouter>
        <ListTile
          to="/mes-listes/l-1"
          name="Noël"
          emoji="🎄"
          recipeCount={1}
          photo={{ status: 'ready', url }}
          mosaic={[]}
        />
      </MemoryRouter>
    )
    const { container, rerender } = render(tile('blob:old'))
    const first = container.querySelector('img[src="blob:old"]')
    if (first === null) throw new Error('No picture')
    fireEvent.error(first)
    expect(photos(container)).toHaveLength(0)

    rerender(tile('blob:new'))

    expect(container.querySelector('img[src="blob:new"]')).toBeInTheDocument()
  })

  it('has no accessibility violation', async () => {
    const { container } = renderTile({ photo: { status: 'ready', url: 'blob:own' } })

    await expectNoAccessibilityViolations(container)
  })
})
