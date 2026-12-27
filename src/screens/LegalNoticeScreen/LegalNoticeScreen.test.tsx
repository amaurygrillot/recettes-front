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

  it('says the editor publishes as a private individual, known to the host, and how to write to them', () => {
    renderScreen()

    expect(linesUnder('Qui édite le site')).toEqual([
      'Éditeur et directeur de la publication : une personne seule, à titre privé et non professionnel, dont l’identité a été confiée à l’hébergeur (LCEN, article 6-III-2)',
      'Contact : ilenresteunpeu.recettes@gmail.com',
    ])
  })

  it('names the host and its address', () => {
    renderScreen()

    expect(linesUnder('Qui l’héberge')).toEqual(
      expect.arrayContaining([
        'Hébergeur : Hostinger International Ltd',
        'Adresse : 61 Lordou Vironos Street, 6023 Larnaca, Chypre',
        'Contact : hostinger.com/contacts',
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
