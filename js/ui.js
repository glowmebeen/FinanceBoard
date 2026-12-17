const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2 });

export function formatMoney(value) {
  return currency.format(Number(value) || 0);
}

export function renderSummary({ balance, income, expenses, count }) {
  document.querySelector('#total-balance').textContent = formatMoney(balance);
  document.querySelector('#monthly-income').textContent = formatMoney(income);
  document.querySelector('#monthly-expenses').textContent = formatMoney(expenses);
  document.querySelector('#transaction-count').textContent = String(count);
}

export function renderBudget({ budget, spent }) {
  const percent = budget > 0 ? (spent / budget) * 100 : 0;
  const remaining = budget - spent;
  document.querySelector('#budget-spent').textContent = formatMoney(spent);
  document.querySelector('#budget-total').textContent = formatMoney(budget);
  document.querySelector('#budget-remaining').textContent = remaining >= 0
    ? `Осталось ${formatMoney(remaining)}` : `Превышение ${formatMoney(Math.abs(remaining))}`;
  document.querySelector('#budget-percent').textContent = `${Math.round(percent)}%`;
  const progress = document.querySelector('#budget-progress');
  progress.style.width = `${Math.min(percent, 100)}%`;
  progress.style.background = percent > 100 ? 'linear-gradient(90deg,#ff7885,#e64f67)' : '';
  document.querySelector('#budget-hint').textContent = percent > 100
    ? 'Бюджет превышен. Проверь расходы за этот месяц.'
    : percent >= 80 ? 'Ты близко к установленному лимиту.' : 'Добавляй расходы, чтобы отслеживать бюджет.';
}

export function renderTransactions(transactions, totalCount) {
  const tbody = document.querySelector('#transactions-list');
  tbody.replaceChildren();
  document.querySelector('#visible-count').textContent = `${transactions.length} из ${totalCount}`;

  if (transactions.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.className = 'empty-row';
    cell.textContent = totalCount ? 'По заданным условиям ничего не найдено.' : 'Операций пока нет. Добавь первую запись.';
    row.append(cell);
    tbody.append(row);
    return;
  }

  transactions.forEach((item) => {
    const row = document.createElement('tr');
    const operation = document.createElement('td');
    operation.className = 'operation-cell';
    const icon = document.createElement('span');
    icon.className = 'operation-icon';
    icon.textContent = item.type === 'income' ? '↗' : '↘';
    const details = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'operation-name';
    name.textContent = item.title;
    const sub = document.createElement('div');
    sub.className = 'operation-type';
    sub.textContent = item.type === 'income' ? 'Доход' : 'Расход';
    details.append(name, sub);
    operation.append(icon, details);

    const category = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = 'category-pill';
    pill.textContent = item.category || 'Другое';
    category.append(pill);

    const date = document.createElement('td');
    date.textContent = new Date(`${item.date}T00:00:00`).toLocaleDateString('ru-RU');

    const amount = document.createElement('td');
    amount.className = item.type === 'income' ? 'amount-income' : 'amount-expense';
    amount.textContent = `${item.type === 'income' ? '+' : '−'}${formatMoney(item.amount)}`;

    const actions = document.createElement('td');
    actions.className = 'row-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'edit-btn';
    edit.dataset.editId = item.id;
    edit.setAttribute('aria-label', `Изменить операцию ${item.title}`);
    edit.title = 'Изменить операцию';
    edit.textContent = '✎';

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-btn';
    remove.dataset.deleteId = item.id;
    remove.setAttribute('aria-label', `Удалить операцию ${item.title}`);
    remove.title = 'Удалить операцию';
    remove.textContent = '×';
    actions.append(edit, remove);

    row.append(operation, category, date, amount, actions);
    tbody.append(row);
  });
}

export function renderWeeklyChart(days) {
  const root = document.querySelector('#weekly-chart');
  root.replaceChildren();
  const max = Math.max(...days.map((day) => day.total), 1);
  days.forEach((day) => {
    const column = document.createElement('div');
    column.className = 'chart-column';
    const value = document.createElement('span');
    value.className = 'chart-value';
    value.textContent = day.total ? compactMoney(day.total) : '—';
    const area = document.createElement('div');
    area.className = 'chart-bar-area';
    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    bar.style.height = `${Math.max(day.total ? (day.total / max) * 100 : 2, 2)}%`;
    bar.title = `${day.label}: ${formatMoney(day.total)}`;
    area.append(bar);
    const label = document.createElement('span');
    label.className = 'chart-day';
    label.textContent = day.label;
    column.append(value, area, label);
    root.append(column);
  });
}

export function renderCategoryStats(categories) {
  const root = document.querySelector('#category-stats');
  root.replaceChildren();
  if (!categories.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-note';
    empty.textContent = 'Пока нет расходов';
    root.append(empty);
    return;
  }
  const max = categories[0].amount;
  categories.slice(0, 5).forEach((item) => {
    const row = document.createElement('div');
    row.className = 'category-row';
    const name = document.createElement('span');
    name.className = 'category-name';
    name.textContent = item.category;
    const amount = document.createElement('span');
    amount.className = 'category-amount';
    amount.textContent = formatMoney(item.amount);
    const track = document.createElement('div');
    track.className = 'category-track';
    const fill = document.createElement('div');
    fill.className = 'category-fill';
    fill.style.width = `${(item.amount / max) * 100}%`;
    track.append(fill);
    row.append(name, amount, track);
    root.append(row);
  });
}

function compactMoney(value) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}м`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}к`;
  return String(Math.round(value));
}
