export const strings = {
  button: 'Filtres',
  buttonActive: (count: number) => `Filtres, ${count} ${count < 2 ? 'actif' : 'actifs'}`,
} as const
