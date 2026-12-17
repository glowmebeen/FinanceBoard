import { loadTransactions, saveTransactions, loadBudget, saveBudget } from './storage.js';
import {
  createTransaction,
  getMonthTotals,
  getBalance,
  getFilteredTransactions
} from './transactions.js';
import { getWeeklyExpenses, getCategoryExpenses } from './statistics.js';
import {
  renderSummary,
  renderBudget,
  renderTransactions,
  renderWeeklyChart,
  renderCategoryStats
} from './ui.js';

const transactions = loadTransactions();
let budget = loadBudget();
let editingId = null;

const transactionModal = document.querySelector('#transaction-modal');
const budgetModal = document.querySelector('#budget-modal');
const transactionForm = document.querySelector('#transaction-form');
const budgetForm = document.querySelector('#budget-form');
const titleInput = document.querySelector('#transaction-title');
const amountInput = document.querySelector('#transaction-amount');
const dateInput = document.querySelector('#transaction-date');
const categorySelect = document.querySelector('#transaction-category');
const modalTitle = document.querySelector('#modal-title');
const toast = document.querySelector('#toast');

const categories = {
  expense: ['Продукты', 'Транспорт', 'Жильё', 'Развлечения', 'Здоровье', 'Покупки', 'Образование', 'Связь', 'Другое'],
  income: ['Зарплата', 'Подработка', 'Подарок', 'Инвестиции', 'Перевод', 'Возврат', 'Другое']
};

function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function refresh() {
  const totals = getMonthTotals(transactions);
  renderSummary({
    balance: getBalance(transactions),
    income: totals.income,
    expenses: totals.expenses,
    count: transactions.length
  });
  renderBudget({ budget, spent: totals.expenses });
  renderTransactions(
    getFilteredTransactions(transactions, {
      query: document.querySelector('#search-input').value,
      type: document.querySelector('#type-filter').value,
      sort: document.querySelector('#sort-select').value
    }),
    transactions.length
  );
  renderWeeklyChart(getWeeklyExpenses(transactions));
  renderCategoryStats(getCategoryExpenses(transactions));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

function updateCategories(type, selectedCategory = '') {
  categorySelect.replaceChildren();
  categories[type].forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    option.selected = category === selectedCategory;
    categorySelect.append(option);
  });
}

function openTransactionModal(type = 'expense', transaction = null) {
  transactionForm.reset();
  editingId = transaction?.id ?? null;
  const selectedType = transaction?.type ?? type;
  transactionForm.elements.type.value = selectedType;
  titleInput.value = transaction?.title ?? '';
  amountInput.value = transaction?.amount ?? '';
  dateInput.value = transaction?.date ?? dateKey();
  updateCategories(selectedType, transaction?.category ?? '');
  modalTitle.textContent = editingId ? 'Изменить операцию' : 'Добавить операцию';
  transactionModal.querySelector('.eyebrow').textContent = editingId ? 'РЕДАКТИРОВАНИЕ' : 'НОВАЯ ЗАПИСЬ';
  transactionModal.querySelector('[type="submit"]').textContent = editingId ? 'Сохранить изменения' : 'Сохранить операцию';
  transactionModal.showModal();
  titleInput.focus();
}

document.querySelector('#current-date').textContent = new Date().toLocaleDateString('ru-RU', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});
updateCategories('expense');
refresh();

document.querySelector('#open-add-modal').addEventListener('click', () => openTransactionModal());
document.querySelectorAll('[data-quick-type]').forEach((button) => {
  button.addEventListener('click', () => openTransactionModal(button.dataset.quickType));
});

transactionForm.querySelectorAll('input[name="type"]').forEach((radio) => {
  radio.addEventListener('change', () => updateCategories(radio.value));
});

transactionForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(transactionForm);
  const title = String(formData.get('title') || '').trim();
  const amount = Number(formData.get('amount'));
  const type = String(formData.get('type'));
  const date = String(formData.get('date'));
  const category = String(formData.get('category'));

  if (!title || !Number.isFinite(amount) || amount <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    showToast('Проверь название, дату и сумму операции.');
    return;
  }

  if (editingId) {
    const index = transactions.findIndex((item) => item.id === editingId);
    if (index !== -1) {
      transactions[index] = { ...transactions[index], title, type, amount, category, date };
    }
    showToast('Операция обновлена.');
  } else {
    transactions.push(createTransaction({ title, type, amount, category, date }));
    showToast(type === 'income' ? 'Доход добавлен.' : 'Расход добавлен.');
  }

  saveTransactions(transactions);
  transactionModal.close();
  refresh();
  editingId = null;
});

document.querySelector('#transactions-list').addEventListener('click', (event) => {
  const editButton = event.target.closest('[data-edit-id]');
  if (editButton) {
    const transaction = transactions.find((item) => item.id === editButton.dataset.editId);
    if (transaction) openTransactionModal(transaction.type, transaction);
    return;
  }

  const deleteButton = event.target.closest('[data-delete-id]');
  if (!deleteButton) return;
  const index = transactions.findIndex((item) => item.id === deleteButton.dataset.deleteId);
  if (index === -1) return;
  const transactionName = transactions[index].title;
  transactions.splice(index, 1);
  saveTransactions(transactions);
  refresh();
  showToast(`Операция «${transactionName}» удалена.`);
});

['#search-input', '#type-filter', '#sort-select'].forEach((selector) => {
  const element = document.querySelector(selector);
  element.addEventListener(selector === '#search-input' ? 'input' : 'change', refresh);
});

document.querySelector('#edit-budget').addEventListener('click', () => {
  document.querySelector('#budget-input').value = String(budget);
  budgetModal.showModal();
});

budgetForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = Number(document.querySelector('#budget-input').value);
  if (!Number.isFinite(value) || value <= 0) {
    showToast('Укажи бюджет больше нуля.');
    return;
  }
  budget = value;
  saveBudget(budget);
  budgetModal.close();
  refresh();
  showToast('Бюджет сохранён.');
});

document.querySelectorAll('[data-close-modal]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});

[transactionModal, budgetModal].forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog === transactionModal) {
      editingId = null;
      modalTitle.textContent = 'Добавить операцию';
      transactionModal.querySelector('.eyebrow').textContent = 'НОВАЯ ЗАПИСЬ';
      transactionModal.querySelector('[type="submit"]').textContent = 'Сохранить операцию';
    }
  });
});

document.querySelectorAll('.nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
  });
});
