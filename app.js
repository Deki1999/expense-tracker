// Simple expense tracker with localStorage

(function () {
  const STORAGE_KEY = "expense.tracker.v1";

  const form = document.getElementById("expenseForm");
  const titleInput = document.getElementById("title");
  const amountInput = document.getElementById("amount");
  const categorySelect = document.getElementById("category");
  const dateInput = document.getElementById("date");

  const listEl = document.getElementById("expenseList");
  const totalEl = document.getElementById("totalAmount");
  const countLabel = document.getElementById("countLabel");
  const clearBtn = document.getElementById("clearAll");

  /** @type {{id:string,title:string,amount:number,category:string,date:string}[]} */
  let items = [];

  // === Helpers ===
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data)) items = data;
    } catch (_) {}
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  function createId() {
    return (
      Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
    );
  }

  function formatAmount(value) {
    return `€${value.toFixed(2)}`;
  }

  // === Render ===
  function render() {
    listEl.innerHTML = "";

    if (!items.length) {
      countLabel.textContent = "No items yet";
      totalEl.textContent = "€0.00";
      return;
    }

    // total
    const total = items.reduce((sum, item) => sum + item.amount, 0);
    totalEl.textContent = formatAmount(total);

    countLabel.textContent =
      items.length === 1 ? "1 expense" : `${items.length} expenses`;

    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "list-item";
      li.dataset.id = item.id;

      // title
      const title = document.createElement("div");
      title.className = "item-title";
      title.textContent = item.title;

      // meta (date + category)
      const meta = document.createElement("div");
      meta.className = "item-meta";

      const dateLabel = document.createElement("span");
      dateLabel.textContent = item.date || "No date";

      const badge = document.createElement("span");
      badge.className =
        "badge category-" + (item.category || "general");
      badge.textContent =
        item.category.charAt(0).toUpperCase() +
        item.category.slice(1);

      meta.appendChild(dateLabel);
      meta.appendChild(badge);

      // amount
      const amount = document.createElement("div");
      amount.className = "amount negative";
      amount.textContent = "-" + formatAmount(item.amount);

      // delete button
      const del = document.createElement("button");
      del.className = "delete-btn";
      del.type = "button";
      del.setAttribute("aria-label", "Delete expense");
      del.textContent = "✕";

      li.appendChild(title);
      li.appendChild(meta);
      li.appendChild(amount);
      li.appendChild(del);

      listEl.appendChild(li);
    });
  }

  // === Events ===

  // Default date = today
  function setToday() {
    const today = new Date().toISOString().slice(0, 10);
    dateInput.value = today;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const amountValue = Number(amountInput.value);
    const category = categorySelect.value || "general";
    const date = dateInput.value;

    if (!title || !amountValue || amountValue <= 0) {
      return;
    }

    items.unshift({
      id: createId(),
      title,
      amount: amountValue,
      category,
      date,
    });

    save();
    render();

    form.reset();
    setToday();
    titleInput.focus();
  });

  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".delete-btn");
    if (!btn) return;

    const li = btn.closest(".list-item");
    const id = li?.dataset.id;
    if (!id) return;

    items = items.filter((item) => item.id !== id);
    save();
    render();
  });

  clearBtn.addEventListener("click", () => {
    if (!items.length) return;
    const ok = confirm("Clear all expenses?");
    if (!ok) return;
    items = [];
    save();
    render();
  });

  // === Init ===
  load();
  setToday();
  render();
})();