import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { ListPhotoField, type ListPhotoFieldProps } from './ListPhotoField'

function renderField(props: Partial<ListPhotoFieldProps> = {}) {
  const pick = { takePhoto: vi.fn(), chooseFromGallery: vi.fn() }
  const onRemove = vi.fn()
  const onCancelSend = vi.fn()
  const view = render(
    <ListPhotoField
      preview={{ status: 'none' }}
      emoji="🎄"
      sending={false}
      saved={false}
      lost={false}
      hint="La photo sera envoyée quand tu créeras la liste."
      pick={pick}
      onRemove={onRemove}
      onCancelSend={onCancelSend}
      {...props}
    />,
  )
  return { pick, onRemove, onCancelSend, user: userEvent.setup(), ...view }
}

describe('ListPhotoField', () => {
  it('offers the two ways to give a photo while there is none', async () => {
    const { pick, user, container } = renderField()

    await user.click(screen.getByRole('button', { name: 'Prendre une photo' }))
    await user.click(screen.getByRole('button', { name: 'Galerie' }))

    expect(pick.takePhoto).toHaveBeenCalledOnce()
    expect(pick.chooseFromGallery).toHaveBeenCalledOnce()
    expect(screen.getByText('JPEG ou PNG, 8 Mo au plus.')).toBeVisible()
    await expectNoAccessibilityViolations(container)
  })

  it('offers « Galerie » only where there is no camera to open', () => {
    renderField({ pick: { takePhoto: undefined, chooseFromGallery: vi.fn() } })

    expect(screen.queryByRole('button', { name: 'Prendre une photo' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Galerie' })).toBeVisible()
  })

  it('shows the photo with « Remplacer » and « Retirer »', async () => {
    const { onRemove, user } = renderField({ preview: { status: 'ready', url: 'blob:x' } })

    expect(screen.getByRole('img', { name: 'Photo de la liste' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Retirer la photo de la liste' }))

    expect(onRemove).toHaveBeenCalledOnce()
  })

  it('locks them while a photo is on its way, with the way to give it up', async () => {
    const { onCancelSend, user } = renderField({
      preview: { status: 'ready', url: 'blob:x' },
      sending: true,
    })

    expect(screen.getByRole('progressbar', { name: 'Envoi de la photo' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Remplacer la photo de la liste' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Annuler l’envoi' }))

    expect(onCancelSend).toHaveBeenCalledOnce()
  })

  it('says what went wrong and offers what can help', () => {
    renderField({
      problem: {
        text: 'JPEG ou PNG uniquement',
        chooseAnother: { label: 'Choisir une autre photo', onChoose: vi.fn() },
      },
    })

    expect(screen.getByRole('alert')).toHaveTextContent('JPEG ou PNG uniquement')
    expect(screen.getByRole('button', { name: 'Choisir une autre photo' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Galerie' })).not.toBeInTheDocument()
  })

  it('says a photo chosen before a lost session was not kept', () => {
    renderField({ lost: true })

    expect(
      screen.getByText('Ta photo n’a pas pu être gardée. Choisis-la de nouveau.'),
    ).toBeVisible()
  })
})
