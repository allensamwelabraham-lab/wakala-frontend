// Geuza namba iwe na koma: 50000 → "50,000"
export function money(value) {
    const number = Number(value) || 0
    return new Intl.NumberFormat('en-US').format(Math.round(number))
}