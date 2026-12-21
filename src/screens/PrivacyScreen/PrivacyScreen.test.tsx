import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { PrivacyScreen } from './PrivacyScreen'

function renderScreen() {
  return render(
    <MemoryRouter>
      <PrivacyScreen />
    </MemoryRouter>,
  )
}

describe('PrivacyScreen', () => {
  it('is titled, and says in its parts what is kept and what can be done with it', () => {
    renderScreen()

    expect(screen.getByRole('heading', { level: 1, name: 'Confidentialité' })).toBeVisible()
    for (const part of [
      'Ton compte',
      'Ce que le serveur voit passer',
      'Sur ton appareil',
      'Tes droits',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: part })).toBeVisible()
    }
  })

  it('says plainly that there is no cookie and where the session is kept', () => {
    renderScreen()

    expect(screen.getByText(/Le site ne dépose aucun cookie\..*sessionStorage/)).toBeVisible()
  })

  it('shows what is still to be written in, so it cannot be missed', () => {
    renderScreen()

    expect(screen.getAllByText(/\[À COMPLÉTER : adresse e-mail de contact\]/)).not.toHaveLength(0)
  })

  it('leads to the account page, where the data is corrected and deleted, and to the legal notice', () => {
    renderScreen()

    expect(screen.getByRole('link', { name: 'Aller à ta page Compte' })).toHaveAttribute(
      'href',
      '/compte',
    )
    expect(screen.getByRole('link', { name: 'Lire les mentions légales' })).toHaveAttribute(
      'href',
      '/mentions-legales',
    )
  })

  it('has no accessibility violation', async () => {
    const { container } = renderScreen()

    await expectNoAccessibilityViolations(container)
  })
})
