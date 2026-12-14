// Formate un montant : 30 -> "30,00 €"
export function formatPrice(value) {
  return `${Number(value).toFixed(2).replace(".", ",")} €`;
}