import "./styles.css";

// Use relative `/api/*` so dev/prod can route appropriately (Vite dev proxy handles local backend).
const API_BASE = "";
const CARD_LABEL = "Visa Executive";

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const child of children) node.append(child);
  return node;
}

const fmtMoney = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });
const fmtDay = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const fmtUpdated = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

function parseISODate(s) {
  // `YYYY-MM-DD` -> Date in local time
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function sumMonth(transactions) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  return transactions
    .filter((t) => {
      const dt = parseISODate(t.date);
      return dt.getFullYear() === y && dt.getMonth() === m;
    })
    .reduce((acc, t) => acc + Number(t.amount || 0), 0);
}

function getDummyPortfolioValue() {
  // Placeholder until real MAX sync exists
  return 128450.32;
}

function LoadingView() {
  const row = () =>
    el("div", { class: "flex items-center justify-between py-3" }, [
      el("div", { class: "flex items-center gap-3" }, [
        el("div", { class: "h-10 w-10 rounded-2xl bg-slate-800/70 animate-pulse" }),
        el("div", {}, [
          el("div", { class: "h-3 w-40 rounded bg-slate-800/70 animate-pulse mb-2" }),
          el("div", { class: "h-3 w-16 rounded bg-slate-800/50 animate-pulse" }),
        ]),
      ]),
      el("div", { class: "h-3 w-16 rounded bg-slate-800/70 animate-pulse" }),
    ]);

  return el("div", { class: "px-4 pt-4" }, [
    el("div", { class: "rounded-3xl border border-slate-800/70 bg-slate-900/40 p-4" }, [
      el("div", { class: "h-5 w-40 rounded bg-slate-800/70 animate-pulse mb-3" }),
      el("div", { class: "space-y-2" }, [row(), row(), row(), row(), row()]),
    ]),
  ]);
}

function ErrorView(message, onRetry) {
  return el("div", { class: "px-4 pt-10" }, [
    el("div", { class: "rounded-3xl border border-rose-900/40 bg-rose-950/30 p-5" }, [
      el("div", { class: "text-base font-semibold text-rose-100", text: "Couldn’t load transactions" }),
      el("div", { class: "mt-1 text-sm text-rose-200/80", text: message }),
      el(
        "button",
        {
          class:
            "mt-4 inline-flex items-center justify-center rounded-2xl bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-inset ring-white/10 active:scale-[0.99]",
          onClick: onRetry,
          type: "button",
        },
        ["Try again"]
      ),
    ]),
  ]);
}

function EmptyView() {
  return el("div", { class: "px-4 pt-10" }, [
    el("div", { class: "rounded-3xl border border-slate-800/70 bg-slate-900/40 p-6" }, [
      el("div", { class: "text-base font-semibold", text: "No transactions yet" }),
      el("div", { class: "mt-1 text-sm text-slate-300/80", text: "Once you connect a card, they’ll show up here." }),
    ]),
  ]);
}

function TransactionRow(t) {
  const amt = Number(t.amount);
  const isCredit = amt > 0;
  const color = isCredit ? "text-emerald-300" : "text-slate-50";
  const subColor = "text-slate-300/80";

  const iconBg = isCredit ? "bg-emerald-500/15 ring-emerald-500/20" : "bg-blue-500/15 ring-blue-500/20";
  const icon = isCredit ? "↩" : "•";

  return el("div", { class: "flex items-center justify-between py-3" }, [
    el("div", { class: "flex min-w-0 items-center gap-3" }, [
      el(
        "div",
        { class: `h-10 w-10 shrink-0 rounded-2xl ${iconBg} ring-1 ring-inset grid place-items-center` },
        [el("div", { class: "text-sm text-white/90", text: icon })]
      ),
      el("div", { class: "min-w-0" }, [
        el("div", { class: "truncate text-[15px] font-semibold", text: t.business_name }),
        el("div", { class: `text-xs ${subColor}`, text: fmtDay.format(parseISODate(t.date)) }),
      ]),
    ]),
    el("div", { class: `ml-3 text-[15px] font-semibold tabular-nums ${color}` }, [
      el("span", { text: fmtMoney.format(amt) }),
    ]),
  ]);
}

function SummaryCard({ monthlySpending, portfolioValue }) {
  const pill = (label, value, tone = "neutral") => {
    const ring =
      tone === "danger"
        ? "ring-rose-500/20 bg-rose-500/10"
        : tone === "brand"
          ? "ring-blue-500/20 bg-blue-500/10"
          : "ring-white/10 bg-white/5";

    return el("div", { class: `rounded-2xl p-4 ring-1 ring-inset ${ring}` }, [
      el("div", { class: "text-xs font-semibold text-slate-300/80", text: label }),
      el("div", { class: "mt-1 text-[20px] font-bold tracking-tight tabular-nums", text: value }),
    ]);
  };

  return el("div", { class: "px-4 pt-4" }, [
    el(
      "div",
      {
        class:
          "rounded-[28px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-4 shadow-[0_20px_60px_-30px_rgba(47,107,255,0.6)]",
      },
      [
        el("div", { class: "flex items-center justify-between" }, [
          el("div", {}, [
            el("div", { class: "text-sm text-slate-300/80", text: "Max-Intel" }),
            el("div", { class: "text-xl font-bold tracking-tight", text: "Dashboard" }),
          ]),
          el("div", { class: "rounded-2xl bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 ring-1 ring-inset ring-white/10", text: CARD_LABEL }),
        ]),
        el("div", { class: "mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" }, [
          pill("Total Monthly Spending", fmtMoney.format(monthlySpending), "danger"),
          pill("Investment Portfolio Value", fmtMoney.format(portfolioValue), "brand"),
        ]),
      ]
    ),
  ]);
}

function TransactionsCard(tx, updatedAtText = "Updated now") {
  return el("div", { class: "px-4 pt-4" }, [
    el("div", { class: "rounded-[28px] border border-white/10 bg-white/5 p-4" }, [
      el("div", { class: "mb-2 flex items-center justify-between" }, [
        el("div", {}, [
          el("div", { class: "text-sm font-semibold text-slate-100", text: "Recent transactions" }),
          el("div", { class: "text-xs text-slate-300/70", text: `${CARD_LABEL} • ${tx.length} items` }),
        ]),
        el("div", { class: "text-xs text-slate-300/70", text: updatedAtText }),
      ]),
      el("div", { class: "divide-y divide-white/10" }, tx.map(TransactionRow)),
    ]),
  ]);
}

function SyncButton({ onClick, disabled = false, label = "Sync with MAX" }) {
  return el("div", { class: "fixed inset-x-0 bottom-0 z-20" }, [
    el("div", { class: "mx-auto w-full max-w-md px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3" }, [
      el(
        "button",
        {
          class:
            "w-full rounded-[22px] bg-gradient-to-b from-blue-500 to-blue-600 px-4 py-3 text-[15px] font-bold text-white shadow-[0_14px_40px_-18px_rgba(47,107,255,0.9)] active:translate-y-[1px] disabled:opacity-60",
          type: "button",
          onClick,
          ...(disabled ? { disabled: "true" } : {}),
        },
        [label]
      ),
    ]),
  ]);
}

function AppShell({ headerRight, content, footer }) {
  return el("div", { class: "min-h-dvh pb-28" }, [
    el(
      "header",
      {
        class:
          "sticky top-0 z-10 border-b border-white/10 bg-slate-950/70 ios-blur",
      },
      [
        el("div", { class: "px-4 pb-3 pt-8" }, [
          el("div", { class: "flex items-end justify-between gap-3" }, [
            el("div", {}, [
              el("div", { class: "text-sm text-slate-300/80", text: "WealthMax" }),
              el("div", { class: "text-2xl font-bold tracking-tight", text: "Max-Intel" }),
            ]),
            headerRight ?? el("div"),
          ]),
        ]),
      ]
    ),
    el("main", { class: "mx-auto w-full max-w-md" }, [content]),
    footer ?? el("div"),
  ]);
}

async function fetchTransactions() {
  const res = await fetch(`${API_BASE}/api/transactions`, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

async function syncTransactions() {
  const res = await fetch(`${API_BASE}/api/sync`, { method: "POST", cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

function mount(node) {
  const root = document.getElementById("app");
  root.replaceChildren(node);
}

function updatedAtLabel(isoString) {
  if (!isoString) return "Updated now";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "Updated now";
  return `Updated ${fmtUpdated.format(d)}`;
}

async function render(shouldSync = false) {
  let isSyncing = true;
  const renderSync = (content) =>
    mount(
      AppShell({
        content,
        footer: SyncButton({
          onClick: () => render(true),
          disabled: isSyncing,
          label: isSyncing ? "Syncing…" : "Sync with MAX",
        }),
      })
    );

  renderSync(LoadingView());
  try {
    const syncPayload = await (shouldSync ? syncTransactions() : Promise.resolve(null));
    const tx = syncPayload?.transactions ?? (await fetchTransactions());
    const updatedAtText = updatedAtLabel(syncPayload?.updated_at);
    isSyncing = false;
    if (!Array.isArray(tx) || tx.length === 0) {
      const content = el("div", {}, [
        SummaryCard({ monthlySpending: 0, portfolioValue: getDummyPortfolioValue() }),
        EmptyView(),
      ]);
      renderSync(content);
      return;
    }

    const monthTotal = sumMonth(tx);
    const monthlySpending = Math.abs(Math.min(0, monthTotal));
    const portfolioValue = getDummyPortfolioValue();

    const content = el("div", {}, [
      SummaryCard({ monthlySpending, portfolioValue }),
      TransactionsCard(tx, updatedAtText),
      el("div", { class: "h-2" }),
    ]);

    renderSync(content);
  } catch (e) {
    isSyncing = false;
    mount(
      AppShell({
        content: el("div", {}, [
          SummaryCard({ monthlySpending: 0, portfolioValue: getDummyPortfolioValue() }),
          ErrorView(e?.message ?? "Unknown error", () => render()),
        ]),
        footer: SyncButton({ onClick: () => render(), label: "Sync with MAX" }),
      })
    );
  }
}

render();

