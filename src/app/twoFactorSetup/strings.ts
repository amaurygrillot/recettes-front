export const strings = {
  scan: {
    title: 'Scanne ce QR code',
    intro: 'Avec ton application d’authentification\u00a0: Aegis, 2FAS, Google Authenticator…',
    qrCode: 'QR code à scanner avec ton application d’authentification',
    byHand: 'Ou tape cette clé à la main',
    done: 'C’est fait',
  },
  verify: {
    title: 'Tape le code affiché',
    intro: 'Pour vérifier que ton application et le site sont d’accord.',
    back: 'Revoir le QR code',
  },
  codes: {
    title: 'Garde tes codes de secours',
    intro:
      'Ils te sauvent si tu perds ton téléphone. Chacun sert une fois. Tu ne les reverras plus.',
    list: 'Tes codes de secours',
    download: 'Télécharger',
    putAway: 'Je les ai rangés',
    finish: 'Terminer',
    finishing: 'Activation…',
  },
  file: {
    name: 'codes-de-secours.txt',
    heading: (date: string) => `Il en reste un peu, codes de secours du ${date}`,
  },
} as const
