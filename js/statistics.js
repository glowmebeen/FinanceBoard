export function getWeeklyExpenses(transactions, now = new Date()) {
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - offset);
    const key = toDateKey(day);
    const total = transactions
      .filter((item) => item.type === 'expense' && item.date === key)
      .reduce((sum, item) => sum + item.amount, 0);
    days.push({ key, label: day.toLocaleDateString('ru-RU', { weekday: 'short' }).replace('.', ''), total });
  }
  return days;
}

export function getCategoryExpenses(transactions, now = new Date()) {
  const totals = new Map();
  transactions.forEach((item) => {
    if (item.type !== 'expense') return;
    const date = new Date(`${item.date}T00:00:00`);
    if (date.getMonth() !== now.getMonth() || date.getFullYear() !== now.getFullYear()) return;
    const category = item.category || 'Другое';
    totals.set(category, (totals.get(category) || 0) + item.amount);
  });
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
