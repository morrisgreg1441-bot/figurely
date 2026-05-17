// Shared client runtime for every calculator. Renders nothing bespoke per
// tool: it reads the page's tool-config, imports that tool's PURE module
// (compute + optional interpret), and recomputes on input. The same compute()
// is unit-tested in Node, so what the user runs is exactly what's verified.
//
// Module contract (pure, no DOM, both unit-tested):
//   compute(values)            -> { [outputId]: number | string | {warn} }
//   interpret(values, outputs) -> short plain-English string | "" (optional)
//
// Engagement layer (all data-driven from tool-config, no per-tool code):
//   - primary outputs shown large as the "answer"
//   - an inline visual (visual.kind: progress | split | meter)
//   - a live interpretation sentence
//   - scenario preset buttons
//   - copy/share of the result (nothing leaves the device unless shared)

document.body.classList.add("js");

const cfgEl = document.getElementById("tool-config");
if (cfgEl) {
  const cfg = JSON.parse(cfgEl.textContent);
  const form = document.getElementById("calc-form");
  const vizEl = document.getElementById("calc-viz");
  const interpEl = document.getElementById("calc-interpret");
  const copyBtn = document.getElementById("calc-copy");

  const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 2 });
  const num = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

  const isWarn = (v) => v && typeof v === "object" && "warn" in v;
  const fmt = (kind, v) => {
    if (isWarn(v)) return { text: v.warn, warn: true };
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

  // Resolve a visual field reference: an output id, else an input id, to a number.
  const numOf = (ref, out, values) => {
    const v = out[ref] !== undefined ? out[ref] : values[ref];
    return isWarn(v) || typeof v !== "number" || !isFinite(v) ? null : v;
  };

  const pct = (n) => Math.max(0, Math.min(100, n));

  const drawVisual = (out, values) => {
    if (!vizEl || !cfg.visual) return;
    // Don't show a visual when the headline answer itself is a caveat.
    const primaryWarn = cfg.outputs.some((o) => o.primary && isWarn(out[o.id]));
    if (primaryWarn) { vizEl.hidden = true; return; }
    const v = cfg.visual;
    let html = "";
    if (v.kind === "progress") {
      const val = numOf(v.value, out, values);
      if (val === null) { vizEl.hidden = true; return; }
      const w = pct((val / (v.max || 100)) * 100);
      html =
        `<div class="bar"><span class="bar-fill" style="width:${w}%"></span></div>` +
        `<p class="viz-cap">${v.caption || ""} <strong>${num.format(val)}%</strong></p>`;
    } else if (v.kind === "split") {
      const parts = (v.parts || []).map((p) => ({ label: p.label, val: numOf(p.value, out, values) }));
      if (parts.some((p) => p.val === null)) { vizEl.hidden = true; return; }
      const total = parts.reduce((s, p) => s + Math.abs(p.val), 0) || 1;
      const segs = parts
        .map((p, i) => `<span class="seg seg-${i}" style="width:${pct((Math.abs(p.val) / total) * 100)}%"></span>`)
        .join("");
      const legend = parts
        .map((p, i) => `<span class="key"><i class="sw sw-${i}"></i>${p.label}: <strong>${gbp.format(p.val)}</strong></span>`)
        .join("");
      html = `<div class="bar split">${segs}</div><p class="viz-cap">${legend}</p>`;
    } else if (v.kind === "meter") {
      const val = numOf(v.value, out, values);
      if (val === null) { vizEl.hidden = true; return; }
      const max = v.max || Math.max(val, v.benchmark || 0) * 1.5 || 1;
      const w = pct((val / max) * 100);
      const bm = v.benchmark != null ? pct((v.benchmark / max) * 100) : null;
      html =
        `<div class="bar meter"><span class="bar-fill" style="width:${w}%"></span>` +
        (bm != null ? `<span class="benchmark" style="left:${bm}%" title="${v.benchmarkLabel || ""}"></span>` : "") +
        `</div><p class="viz-cap">${v.caption || ""}` +
        (bm != null ? ` <span class="muted">(marker: ${v.benchmarkLabel || v.benchmark})</span>` : "") +
        `</p>`;
    }
    if (html) { vizEl.innerHTML = html; vizEl.hidden = false; }
    else vizEl.hidden = true;
  };

  let mod = {};
  const lastText = { v: "" };

  const render = () => {
    if (!mod.compute) return;
    const values = readValues();
    let out;
    try { out = mod.compute(values) || {}; } catch { out = {}; }

    for (const o of cfg.outputs) {
      const cell = document.getElementById("out-" + o.id);
      if (!cell) continue;
      const { text, warn } = fmt(o.kind, out[o.id]);
      cell.textContent = text;
      cell.classList.toggle("warn", !!warn);
    }

    if (interpEl && typeof mod.interpret === "function") {
      let line = "";
      try { line = mod.interpret(values, out) || ""; } catch { line = ""; }
      interpEl.textContent = line;
      interpEl.hidden = !line;
    }

    drawVisual(out, values);

    // Plain-text summary for copy/share (built fresh each render).
    lastText.v =
      `${document.title.split(" · ")[0]}\n` +
      cfg.inputs.map((f) => `${f.label}: ${document.getElementById("in-" + f.id).value}`).join("\n") +
      "\n—\n" +
      cfg.outputs.map((o) => `${o.label}: ${fmt(o.kind, out[o.id]).text}`).join("\n") +
      `\n${location.href}`;
  };

  import(`/js/tools/${cfg.id}.js`)
    .then((m) => { mod = m; render(); })
    .catch(() => { /* module missing — page still useful via the explained method */ });

  if (form) {
    form.addEventListener("input", render);
    form.addEventListener("change", render);
    form.addEventListener("click", (e) => {
      const b = e.target.closest(".preset");
      if (!b) return;
      const p = (cfg.presets || [])[Number(b.dataset.preset)];
      if (!p) return;
      for (const [k, val] of Object.entries(p.values)) {
        const el = document.getElementById("in-" + k);
        if (el) el.value = val;
      }
      render();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = lastText.v;
      try {
        if (navigator.share) await navigator.share({ text });
        else { await navigator.clipboard.writeText(text); copyBtn.textContent = "Copied ✓"; setTimeout(() => (copyBtn.textContent = "Copy result"), 1800); }
      } catch { /* user dismissed share / clipboard blocked — no-op */ }
    });
  }
}
