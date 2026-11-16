/** « Aucune recette », « 1 recette », « 12 recettes »: never « 0 recette » (the boards' L3, L24). */
export function formatRecipeCount(count: number): string {
  if (count === 0) return 'Aucune recette'
  return count === 1 ? '1 recette' : `${count.toString()} recettes`
}
