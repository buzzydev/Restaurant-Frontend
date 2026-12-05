// Narxni "35 000 so'm" ko'rinishida formatlash
export function formatPrice(amount) {
  const num = Number(amount) || 0;
  const formatted = Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} so'm`;
}

// Karta raqamini 4 ta raqamdan guruhlab ko'rsatish (masalan: 8600 1234 ...)
export function formatCardNumberInput(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

// To'ldirish summasi inputini bo'shliqlar bilan formatlash
export function formatAmountInput(value) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
