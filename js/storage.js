const STORAGE_KEY = 'financeboard.transactions.v1';
const BUDGET_KEY = 'financeboard.budget.v1';

export function loadTransactions() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter(isValidTransaction) : [];
  } catch {
    return [];
  }
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch (error) {
    console.error('Не удалось сохранить операции:', error);
    return false;
  }
}

export function loadBudget() {
  try {
    const value = Number(localStorage.getItem(BUDGET_KEY));
    return Number.isFinite(value) && value > 0 ? value : 50000;
  } catch {
    return 50000;
  }
}

export function saveBudget(value) {
  try {
    localStorage.setItem(BUDGET_KEY, String(value));
    return true;
  } catch (error) {
    console.error('Не удалось сохранить бюджет:', error);
    return false;
  }
}

function isValidTransaction(item) {
  return item
    && typeof item.id === 'string'
    && typeof item.title === 'string'
    && item.title.trim().length > 0
    && (item.type === 'income' || item.type === 'expense')
    && Number.isFinite(Number(item.amount))
    && Number(item.amount) > 0
    && typeof item.date === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(item.date);
}
