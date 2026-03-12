const STORAGE_KEY = "personal_finance_entries_v1";

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return `${value.toFixed(2)} RSD`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function isSameDay(dateStr, refDate = new Date()) {
  const d = new Date(dateStr);
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth() &&
    d.getDate() === refDate.getDate()
  );
}

function isSameMonth(dateStr, refDate = new Date()) {
  const d = new Date(dateStr);
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth()
  );
}

function isSameYear(dateStr, refDate = new Date()) {
  const d = new Date(dateStr);
  return d.getFullYear() === refDate.getFullYear();
}

function computeTotals(entries) {
  const now = new Date();
  let day = 0;
  let month = 0;
  let year = 0;

  for (const e of entries) {
    const sign = e.type === "income" ? 1 : -1;
    if (isSameDay(e.date, now)) day += sign * e.amount;
    if (isSameMonth(e.date, now)) month += sign * e.amount;
    if (isSameYear(e.date, now)) year += sign * e.amount;
  }

  return { day, month, year };
}

function renderTotals(entries) {
  const { day, month, year } = computeTotals(entries);
  document.getElementById("daily-total").textContent = formatCurrency(day);
  document.getElementById("monthly-total").textContent = formatCurrency(month);
  document.getElementById("yearly-total").textContent = formatCurrency(year);
}

function applyFilters(entries) {
  const period = document.getElementById("filter-period").value;
  const type = document.getElementById("filter-type").value;
  const now = new Date();

  return entries.filter((e) => {
    if (type !== "all" && e.type !== type) return false;

    if (period === "day" && !isSameDay(e.date, now)) return false;
    if (period === "month" && !isSameMonth(e.date, now)) return false;
    if (period === "year" && !isSameYear(e.date, now)) return false;

    return true;
  });
}

function renderTable(entries) {
  const tbody = document.getElementById("transactions-body");
  tbody.innerHTML = "";

  const filtered = applyFilters(entries);

  if (!filtered.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.className = "empty-state";
    td.textContent = "Još nema unosa za izabrani period.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  for (const e of sorted) {
    const tr = document.createElement("tr");

    const dateTd = document.createElement("td");
    dateTd.textContent = e.date;
    tr.appendChild(dateTd);

    const typeTd = document.createElement("td");
    const typeSpan = document.createElement("span");
    typeSpan.className =
      e.type === "income" ? "badge-income" : "badge-expense";
    typeSpan.textContent = e.type === "income" ? "Prihod" : "Trošak";
    typeTd.appendChild(typeSpan);
    tr.appendChild(typeTd);

    const catTd = document.createElement("td");
    catTd.textContent = e.category || "—";
    tr.appendChild(catTd);

    const amountTd = document.createElement("td");
    amountTd.className =
      "right " + (e.type === "income" ? "amount-income" : "amount-expense");
    amountTd.textContent = (e.type === "income" ? "+" : "-") + formatCurrency(e.amount);
    tr.appendChild(amountTd);

    const noteTd = document.createElement("td");
    noteTd.textContent = e.note || "";
    tr.appendChild(noteTd);

    const actionTd = document.createElement("td");
    actionTd.className = "right";
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = "Obriši";
    delBtn.addEventListener("click", () => {
      const remaining = entries.filter((x) => x.id !== e.id);
      saveEntries(remaining);
      renderTotals(remaining);
      renderTable(remaining);
    });
    actionTd.appendChild(delBtn);
    tr.appendChild(actionTd);

    tbody.appendChild(tr);
  }
}

function setupForm(entries) {
  const form = document.getElementById("entry-form");
  const dateInput = document.getElementById("date");
  const typeInput = document.getElementById("type");
  const categoryInput = document.getElementById("category");
  const amountInput = document.getElementById("amount");
  const noteInput = document.getElementById("note");

  dateInput.value = todayISO();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Number(amountInput.value);
    if (!amount || amount <= 0) {
      alert("Unesi pozitivan iznos.");
      return;
    }

    const entry = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      date: dateInput.value || todayISO(),
      type: typeInput.value === "income" ? "income" : "expense",
      category: categoryInput.value.trim(),
      amount,
      note: noteInput.value.trim(),
      createdAt: Date.now(),
    };

    const updated = [...entries, entry];
    entries.length = 0;
    entries.push(...updated);

    saveEntries(updated);
    renderTotals(updated);
    renderTable(updated);

    amountInput.value = "";
    noteInput.value = "";
  });
}

function setupFilters(entries) {
  document
    .getElementById("filter-period")
    .addEventListener("change", () => renderTable(entries));
  document
    .getElementById("filter-type")
    .addEventListener("change", () => renderTable(entries));
}

function setupClearAll(entries) {
  const btn = document.getElementById("clear-all");
  btn.addEventListener("click", () => {
    if (!entries.length) return;
    if (
      !confirm(
        "Da li si siguran/na da želiš da obrišeš sve podatke? Ova akcija je trajna."
      )
    ) {
      return;
    }
    entries.length = 0;
    saveEntries(entries);
    renderTotals(entries);
    renderTable(entries);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const entries = loadEntries();
  renderTotals(entries);
  renderTable(entries);
  setupForm(entries);
  setupFilters(entries);
  setupClearAll(entries);
});

