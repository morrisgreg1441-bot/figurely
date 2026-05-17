// Shared client runtime for every calculator. It renders nothing bespoke per
// tool: it reads the page's tool-config, imports that tool's PURE compute()
// module, and recomputes on input. The same compute() is unit-tested in Node,
// so what the user runs is exactly what's verified.
//
// Compute contract:  compute(values) -> { [outputId]: result }
//   result is a number, a string, or { warn: "message" } to show a caveat
//   instead of a value (e.g. divide-by-zero / no break-even). Pure, no DOM.

document.body.classList.add("js");

const cfgEl = document.getElementById("tool-config");
if (cfgEl) {
  const cfg = JSON.parse(cfgEl.textContent);
  const form = document.getElementById("calc-form");

  const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 2 });
  const num = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

  const fmt = (kind, v) => {
    if (v && typeof v === "object" && "warn" in v) return { text: v.warn, warn: true };
    if (v === null || v === undefined || (typeof v === "number" && !isFinite(v)))
      return { text: "—", warn: false };
    if (kind === "currency") return { text: gbp.format(v), warn: false };
    if (kind === "percent") return { text: num.format(v) + "%", warn: false };
    if (kind === "number") return { text: num.format(v), warn: false };
    return { text: String(v), warn: false };
  };

  const readValues = () => {
    const values = {};
    for (const f of cfg.inputs) {
      const el = document.getElementById("in-" + f.id);
      const raw = el ? el.value.trim() : "";
      values[f.id] = raw === "" ? NaN : Number(raw);
    }
    return values;
  };

  let compute;
  const render = () => {
    if (!compute) return;
    let out;
    try {
      out = compute(readValues()) || {};
    } catch {
      out = {};
    }
    for (const o of cfg.outputs) {
      const cell = document.getElementById("out-" + o.id);
      if (!cell) continue;
      const { text, warn } = fmt(o.kind, out[o.id]);
      cell.textContent = text;
      cell.classList.toggle("warn", !!warn);
    }
  };

  import(`/js/tools/${cfg.id}.js`)
    .then((m) => {
      compute = m.compute;
      render();
    })
    .catch(() => {
      /* compute module missing — page still useful via the explained method */
    });

  if (form) {
    form.addEventListener("input", render);
    form.addEventListener("change", render);
  }
}
