export function createTransaction({ title, type, amount, category, date }) {
  return {
    id: makeId(),
    title: title.trim(),
    type,
    amount: Number(amount),
    category,
    date,
    createdAt: Date.now()
  };
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `tx-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getMonthTotals(transactions, date = new Date()) {
  const month = date.getMonth();
  const year = date.getFullYear();
  return transactions.reduce((totals, item) => {
    const d = new Date(`${item.date}T00:00:00`);
    if (d.getMonth() === month && d.getFullYear() === year) {
      if (item.type === 'income') totals.income += item.amount;
      else totals.expenses += item.amount;
    }
    return totals;
  }, { income: 0, expenses: 0 });
}

export function getBalance(transactions) {
  return transactions.reduce((balance, item) =>
    balance + (item.type === 'income' ? item.amount : -item.amount), 0);
}

export function getFilteredTransactions(transactions, { query = '', type = 'all', sort = 'newest' } = {}) {
  const normalized = query.trim().toLocaleLowerCase('ru');
  const result = transactions.filter((item) => {
    const matchesQuery = !normalized
      || item.title.toLocaleLowerCase('ru').includes(normalized)
      || (item.category || '').toLocaleLowerCase('ru').includes(normalized);
    return matchesQuery && (type === 'all' || item.type === type);
  });
  return result.sort((a, b) => {
    if (sort === 'oldest') return a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0);
    if (sort === 'amount-desc') return b.amount - a.amount;
    if (sort === 'amount-asc') return a.amount - b.amount;
    return b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0);
  });
}
