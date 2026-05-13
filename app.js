const storageKey = "aquaconta.entries.v1";
const settingsKey = "aquaconta.settings.v1";

const euro = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR"
});

const monthNames = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

let entries = loadEntries();

const state = {
  month: currentMonth(),
  settings: loadSettings()
};

const els = {
  monthPicker: document.querySelector("#monthPicker"),
  prevMonth: document.querySelector("#prevMonth"),
  nextMonth: document.querySelector("#nextMonth"),
  ivaRate: document.querySelector("#ivaRate"),
  irpfRate: document.querySelector("#irpfRate"),
  form: document.querySelector("#entryForm"),
  entryType: document.querySelector("#entryType"),
  entryDate: document.querySelector("#entryDate"),
  entryConcept: document.querySelector("#entryConcept"),
  entryAmount: document.querySelector("#entryAmount"),
  entryStatus: document.querySelector("#entryStatus"),
  seedData: document.querySelector("#seedData"),
  clearData: document.querySelector("#clearData"),
  exportCsv: document.querySelector("#exportCsv"),
  netProfit: document.querySelector("#netProfit"),
  incomeBase: document.querySelector("#incomeBase"),
  expenseBase: document.querySelector("#expenseBase"),
  cashFlow: document.querySelector("#cashFlow"),
  incomeTrend: document.querySelector("#incomeTrend"),
  expenseTrend: document.querySelector("#expenseTrend"),
  vatCharged: document.querySelector("#vatCharged"),
  vatPaid: document.querySelector("#vatPaid"),
  vatDue: document.querySelector("#vatDue"),
  irpfWithheld: document.querySelector("#irpfWithheld"),
  taxStatus: document.querySelector("#taxStatus"),
  taxAdvice: document.querySelector("#taxAdvice"),
  entriesTable: document.querySelector("#entriesTable"),
  closingSummary: document.querySelector("#closingSummary"),
  chart: document.querySelector("#chart"),
  bestMonth: document.querySelector("#bestMonth")
};

init();

function init() {
  els.monthPicker.value = state.month;
  els.entryDate.value = `${state.month}-01`;
  els.ivaRate.value = state.settings.ivaRate;
  els.irpfRate.value = state.settings.irpfRate;

  els.monthPicker.addEventListener("change", () => {
    state.month = els.monthPicker.value || currentMonth();
    els.entryDate.value = `${state.month}-01`;
    render();
  });

  els.prevMonth.addEventListener("click", () => shiftMonth(-1));
  els.nextMonth.addEventListener("click", () => shiftMonth(1));
  els.ivaRate.addEventListener("change", updateSettings);
  els.irpfRate.addEventListener("change", updateSettings);
  els.form.addEventListener("submit", addEntry);
  els.seedData.addEventListener("click", seedExampleData);
  els.clearData.addEventListener("click", clearEntries);
  els.exportCsv.addEventListener("click", exportCsv);
  els.entriesTable.addEventListener("click", deleteEntry);

  render();
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(settingsKey)) || { ivaRate: "0.21", irpfRate: "0.15" };
  } catch {
    return { ivaRate: "0.21", irpfRate: "0.15" };
  }
}

function saveEntries() {
  localStorage.setItem(storageKey, JSON.stringify(entries));
}

function updateSettings() {
  state.settings = {
    ivaRate: els.ivaRate.value,
    irpfRate: els.irpfRate.value
  };
  localStorage.setItem(settingsKey, JSON.stringify(state.settings));
  render();
}

function addEntry(event) {
  event.preventDefault();
  const amount = Number(els.entryAmount.value);
  if (!Number.isFinite(amount) || amount <= 0) return;

  entries.unshift({
    id: crypto.randomUUID(),
    type: els.entryType.value,
    date: els.entryDate.value,
    concept: els.entryConcept.value.trim(),
    amount,
    status: els.entryStatus.value,
    ivaRate: Number(els.ivaRate.value),
    irpfRate: els.entryType.value === "income" ? Number(els.irpfRate.value) : 0
  });

  saveEntries();
  els.form.reset();
  els.entryDate.value = `${state.month}-01`;
  els.ivaRate.value = state.settings.ivaRate;
  els.irpfRate.value = state.settings.irpfRate;
  render();
}

function deleteEntry(event) {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  entries = entries.filter((entry) => entry.id !== button.dataset.delete);
  saveEntries();
  render();
}

function clearEntries() {
  if (!entries.length) return;
  const ok = confirm("¿Quieres vaciar todos los movimientos guardados en este navegador?");
  if (!ok) return;
  entries = [];
  saveEntries();
  render();
}

function seedExampleData() {
  const [year, month] = state.month.split("-").map(Number);
  const lastMonth = addMonths(state.month, -1);
  const example = [
    entry("income", `${state.month}-03`, "Proyecto web - anticipo", 1800, "paid"),
    entry("income", `${state.month}-14`, "Mantenimiento mensual cliente Norte", 650, "pending"),
    entry("expense", `${state.month}-05`, "Software y herramientas", 129, "paid"),
    entry("expense", `${state.month}-09`, "Coworking", 220, "paid"),
    entry("expense", `${state.month}-17`, "Publicidad online", 310, "pending"),
    entry("income", `${lastMonth}-08`, "Consultoría producto", 1450, "paid"),
    entry("expense", `${lastMonth}-11`, "Gestoría", 85, "paid"),
    entry("expense", `${addMonths(state.month, -2)}-12`, "Equipo oficina", 540, "paid")
  ];

  entries = [...example, ...entries];
  saveEntries();
  render();
}

function entry(type, date, concept, amount, status) {
  return {
    id: crypto.randomUUID(),
    type,
    date,
    concept,
    amount,
    status,
    ivaRate: Number(els.ivaRate.value),
    irpfRate: type === "income" ? Number(els.irpfRate.value) : 0
  };
}

function shiftMonth(delta) {
  state.month = addMonths(state.month, delta);
  els.monthPicker.value = state.month;
  els.entryDate.value = `${state.month}-01`;
  render();
}

function addMonths(monthKey, delta) {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function render() {
  const monthly = entries.filter((entryItem) => entryItem.date.startsWith(state.month));
  const previous = entries.filter((entryItem) => entryItem.date.startsWith(addMonths(state.month, -1)));
  const totals = calculateTotals(monthly);
  const previousTotals = calculateTotals(previous);

  els.netProfit.textContent = euro.format(totals.netProfit);
  els.incomeBase.textContent = euro.format(totals.incomeBase);
  els.expenseBase.textContent = euro.format(totals.expenseBase);
  els.cashFlow.textContent = euro.format(totals.cashFlow);
  els.incomeTrend.textContent = trendText(totals.incomeBase, previousTotals.incomeBase, "ingresos");
  els.expenseTrend.textContent = trendText(totals.expenseBase, previousTotals.expenseBase, "gastos");

  els.vatCharged.textContent = euro.format(totals.vatCharged);
  els.vatPaid.textContent = euro.format(totals.vatPaid);
  els.vatDue.textContent = euro.format(totals.vatDue);
  els.irpfWithheld.textContent = euro.format(totals.irpfWithheld);
  els.taxStatus.textContent = totals.vatDue >= 0 ? "A pagar" : "A compensar";
  els.taxAdvice.textContent = fiscalAdvice(totals);

  renderEntries(monthly);
  renderClosing(totals, monthly.length);
  renderChart();
}

function calculateTotals(items) {
  return items.reduce((acc, item) => {
    const vat = item.amount * item.ivaRate;
    const irpf = item.amount * item.irpfRate;
    const gross = item.type === "income" ? item.amount + vat - irpf : item.amount + vat;

    if (item.type === "income") {
      acc.incomeBase += item.amount;
      acc.vatCharged += vat;
      acc.irpfWithheld += irpf;
      acc.grossIncome += gross;
    } else {
      acc.expenseBase += item.amount;
      acc.vatPaid += vat;
      acc.grossExpense += gross;
    }

    if (item.status === "paid") {
      acc.cashFlow += item.type === "income" ? gross : -gross;
    }

    acc.vatDue = acc.vatCharged - acc.vatPaid;
    acc.netProfit = acc.incomeBase - acc.expenseBase - Math.max(acc.vatDue, 0) - acc.irpfWithheld;
    return acc;
  }, {
    incomeBase: 0,
    expenseBase: 0,
    vatCharged: 0,
    vatPaid: 0,
    vatDue: 0,
    irpfWithheld: 0,
    grossIncome: 0,
    grossExpense: 0,
    cashFlow: 0,
    netProfit: 0
  });
}

function trendText(current, previous, label) {
  if (!previous && !current) return `Sin ${label}`;
  if (!previous) return `Nuevo mes con ${label}`;
  const change = ((current - previous) / previous) * 100;
  const sign = change >= 0 ? "+" : "";
  return `${sign}${change.toFixed(1)}% frente al mes anterior`;
}

function fiscalAdvice(totals) {
  if (!totals.incomeBase && !totals.expenseBase) return "Introduce movimientos para ver el cálculo fiscal.";
  if (totals.vatDue < 0) return "El IVA soportado supera al repercutido: podrías compensar saldo.";
  if (totals.netProfit < 0) return "El mes está en pérdida estimada: revisa gastos y cobros pendientes.";
  return "El periodo está controlado: revisa cobros pendientes antes del cierre.";
}

function renderEntries(items) {
  if (!items.length) {
    els.entriesTable.innerHTML = `<tr><td colspan="6">No hay movimientos en este mes.</td></tr>`;
    return;
  }

  els.entriesTable.innerHTML = items
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((item) => {
      const vat = item.amount * item.ivaRate;
      const irpf = item.amount * item.irpfRate;
      const total = item.type === "income" ? item.amount + vat - irpf : item.amount + vat;
      const label = item.type === "income" ? "Ingreso" : "Gasto";
      return `
        <tr>
          <td>${formatDate(item.date)}</td>
          <td>${escapeHtml(item.concept)}<br><small>${item.status === "paid" ? "Liquidado" : "Pendiente"}</small></td>
          <td><span class="type-badge ${item.type}">${label}</span></td>
          <td>${euro.format(item.amount)}</td>
          <td>${euro.format(total)}</td>
          <td><button class="delete-row" type="button" data-delete="${item.id}" aria-label="Eliminar movimiento">×</button></td>
        </tr>
      `;
    })
    .join("");
}

function renderClosing(totals, count) {
  const items = [
    ["Movimientos", String(count)],
    ["Facturado con IVA", euro.format(totals.grossIncome)],
    ["Pagado con IVA", euro.format(totals.grossExpense)],
    ["Margen base", `${margin(totals)}%`]
  ];

  els.closingSummary.innerHTML = items.map(([label, value]) => `
    <div>
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join("");
}

function renderChart() {
  const months = Array.from({ length: 6 }, (_, index) => addMonths(state.month, index - 5));
  const values = months.map((month) => calculateTotals(entries.filter((item) => item.date.startsWith(month))).netProfit);
  const max = Math.max(...values.map((value) => Math.abs(value)), 1);
  const best = values.reduce((acc, value, index) => value > acc.value ? { value, index } : acc, { value: -Infinity, index: 0 });

  els.bestMonth.textContent = best.value > 0 ? `Mejor: ${monthNames[Number(months[best.index].slice(5)) - 1]}` : "Sin beneficios";
  els.chart.innerHTML = months.map((month, index) => {
    const value = values[index];
    const height = Math.max(Math.abs(value) / max * 100, value === 0 ? 2 : 8);
    const label = monthNames[Number(month.slice(5)) - 1];
    return `
      <div class="bar-slot" title="${label}: ${euro.format(value)}">
        <div class="bar-fill ${value < 0 ? "negative" : ""}" style="height: ${height}%"></div>
        <span>${label}</span>
      </div>
    `;
  }).join("");
}

function margin(totals) {
  if (!totals.incomeBase) return "0.0";
  return ((totals.incomeBase - totals.expenseBase) / totals.incomeBase * 100).toFixed(1);
}

function exportCsv() {
  const monthly = entries.filter((item) => item.date.startsWith(state.month));
  const header = ["fecha", "concepto", "tipo", "base", "iva", "irpf", "total", "estado"];
  const rows = monthly.map((item) => {
    const vat = item.amount * item.ivaRate;
    const irpf = item.amount * item.irpfRate;
    const total = item.type === "income" ? item.amount + vat - irpf : item.amount + vat;
    return [item.date, item.concept, item.type, item.amount, vat, irpf, total, item.status];
  });
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `aquaconta-${state.month}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short" }).format(new Date(`${value}T00:00:00`));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
