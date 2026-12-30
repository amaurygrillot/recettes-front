import { render, screen } from '@testing-library/react'
import { encode } from 'uqr'
import { describe, expect, it } from 'vitest'
import { QrCode } from './QrCode'

describe('QrCode', () => {
  it('draws every dark square of the code, and only them', () => {
    const value = 'otpauth://totp/Mijotine:odile74?secret=MJ7T4QKDX2LP9RVB'
    render(<QrCode value={value} label="QR code à scanner" />)

    const drawing = screen.getByRole('img', { name: 'QR code à scanner' }).innerHTML
    const dark = encode(value, { ecc: 'M', border: 0 }).data.flat().filter(Boolean)
    expect(drawing.match(/h1v1h-1z/g)).toHaveLength(dark.length)
  })
})
