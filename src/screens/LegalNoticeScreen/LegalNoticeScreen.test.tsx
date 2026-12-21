import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { LegalNoticeScreen } from './LegalNoticeScreen'

function renderScreen() {
  return render(
    <MemoryRouter>
      <LegalNoticeScreen />
    </MemoryRouter>,
  )
}

/** The lines of the part under `heading`. */
function linesUnder(heading: string): (string | null)[] {
  const part = screen.getByRole('heading', { level: 2, name: heading }).closest('section')
  if (part === null) throw new Error(`No part titled ${heading}`)
  return within(part)
    .getAllByRole('listitem')
    .map((line) => line.textContent)
}

describe('LegalNoticeScreen', () => {
  it('is titled', () => {
    renderScreen()

    expect(screen.getByRole('heading', { level: 1, name: 'Mentions légales' })).toBeVisible()
  })

  it('names the editor with the placeholders left to fill in', () => {
    renderScreen()

    expect(linesUnder('Qui édite le site')).toEqual([
      'Éditeur et directeur de la publication : [À COMPLÉTER : prénom et nom], particulier',
      'Adresse : [À COMPLÉTER : adresse postale]',
      'Contact : [À COMPLÉTER : adresse e-mail de contact]',
    ])
  })

  it('names the host and its address', () => {
    renderScreen()

    expect(linesUnder('Qui l’héberge')).toEqual(
      expect.arrayContaining([
        'Hébergeur : Hostinger International Ltd',
        'Adresse : 61 Lordou Vironos Street, 6023 Larnaca, Chypre',
      ]),
    )
  })

  it('leads to the privacy page', () => {
    renderScreen()

    expect(screen.getByRole('link', { name: 'Lire la page Confidentialité' })).toHaveAttribute(
      'href',
      '/confidentialite',
    )
  })

  it('has no accessibility violation', async () => {
    const { container } = renderScreen()

    await expectNoAccessibilityViolations(container)
  })
})
