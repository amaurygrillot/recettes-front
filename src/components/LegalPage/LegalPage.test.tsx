import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { LegalPage } from './LegalPage'

function renderPage() {
  return render(
    <LegalPage
      title="Mentions légales"
      updated="Mise à jour : 21 décembre 2026"
      intro="Un site personnel."
      sections={[
        { heading: 'Qui édite le site', paragraphs: ['Une personne seule.'] },
        { heading: 'Qui l’héberge', items: ['Un hébergeur', 'Une adresse'] },
      ]}
    >
      <a href="/confidentialite">Confidentialité</a>
    </LegalPage>,
  )
}

describe('LegalPage', () => {
  it('gives the page its title and each part its heading, paragraphs and list', () => {
    renderPage()

    expect(screen.getByRole('main')).toBeVisible()
    expect(screen.getByRole('heading', { level: 1, name: 'Mentions légales' })).toBeVisible()
    expect(screen.getByText('Mise à jour : 21 décembre 2026')).toBeVisible()
    expect(screen.getByRole('heading', { level: 2, name: 'Qui édite le site' })).toBeVisible()
    expect(screen.getByText('Une personne seule.')).toBeVisible()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Un hébergeur',
      'Une adresse',
    ])
  })

  it('closes with the links it is given', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Confidentialité' })).toBeVisible()
  })

  it('has no accessibility violation', async () => {
    const { container } = renderPage()

    await expectNoAccessibilityViolations(container)
  })
})
