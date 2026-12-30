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
      'Ce que voient les administrateurs',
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

  it('says what the server log holds, why, and that it is deleted after 90 days', () => {
    renderScreen()

    expect(
      screen.getByText(/Chaque demande .* ton adresse IP.* ce que ton navigateur dit de lui-même/),
    ).toBeVisible()
    expect(screen.getByText(/protéger le site.*effacée au bout de 90 jours/)).toBeVisible()
    expect(screen.getByText(/Le journal du serveur garde chaque ligne 90 jours/)).toBeVisible()
  })

  it('says what the administrators see, and that what they do is noted for a year', () => {
    renderScreen()

    expect(screen.getByText(/ton adresse e-mail, ton prénom et ton nom.*dernière/)).toBeVisible()
    expect(screen.getByText(/jamais ce qu’il y a dans tes listes/)).toBeVisible()
    expect(screen.getByText(/noté dans un journal des actions/)).toBeVisible()
    expect(screen.getByText(/journal des actions.*chaque ligne un an/)).toBeVisible()
  })

  it('says how the visits are counted, without saying who came, and for how long', () => {
    renderScreen()

    expect(
      screen.getByText(/compter les visites.*jamais qui est venu.*le temps de la journée/),
    ).toBeVisible()
    expect(screen.getByText(/nombre de visites de chaque jour est gardé 24 mois/)).toBeVisible()
  })

  it('says what the two-factor authentication keeps, and until when', () => {
    renderScreen()

    expect(screen.getByText(/la clé partagée avec ton téléphone, chiffrée/)).toBeVisible()
    expect(
      screen.getByText(/double authentification.*est effacée quand tu la désactives/),
    ).toBeVisible()
  })

  it('says where to write for the rights it cannot serve itself', () => {
    renderScreen()

    expect(screen.getByText(/écris à ilenresteunpeu\.recettes@gmail\.com/)).toBeVisible()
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
