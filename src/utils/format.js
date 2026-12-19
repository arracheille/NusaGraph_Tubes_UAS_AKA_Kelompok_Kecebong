export const SCEN = {
  avg: "Rata-rata (graf geografis)",
  best: "Terbaik (titik awal terisolasi)",
  worst: "Terburuk (rantai, kedalaman = n)",
};

export const COLORS = {
  start: "#0e2e49",
  reach: "#3f8494",
  other: "#7f919e",
  edgeOther: "#cbd5db",
  ring: "#0e2e49",
};

export const fmtInt = (n) => n.toLocaleString("id-ID");

export function fmtMs(ms) {
  if (ms == null) return "—";
  if (ms >= 1) return ms.toFixed(2) + " ms";
  if (ms >= 0.001) return (ms * 1000).toFixed(1) + " µs";
  return "< 1 µs";
}

export function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function clamp(v, a, b, d) {
  const num = parseInt(v, 10);
  return isNaN(num) ? d : Math.min(b, Math.max(a, num));
}

export function parseSizes(text) {
  const set = new Set();
  String(text)
    .split(/[\s,;]+/)
    .forEach((t) => {
      const v = parseInt(t, 10);
      if (v >= 1 && v <= 10000) set.add(v);
    });
  return [...set].sort((a, b) => a - b);
}

export const tick = () => new Promise((r) => setTimeout(r, 0));

export function sortResults(results) {
  return [...results].sort((a, b) =>
    a.scenario === b.scenario ? a.n - b.n : a.scenario < b.scenario ? -1 : 1
  );
}

export function noteFor(r) {
  const parts = [];
  if (r.rec && r.rec.overflow) {
    parts.push("Rekursif: stack overflow (kedalaman " + fmtInt(r.depth) + ")");
  }
  if (r.it && r.it.overflow) parts.push("Iteratif gagal");
  if (r.mismatch) parts.push("Hasil kedua algoritma berbeda");
  if (!parts.length && r.scenario === "best") {
    parts.push("Titik awal tanpa tetangga");
  }
  if (!parts.length && r.scenario === "worst") {
    parts.push("Satu jalur panjang");
  }
  return parts.join("; ");
}

export function resultsCSV(results) {
  const h = [
    "skenario",
    "V",
    "E",
    "terjangkau",
    "kedalaman_maks",
    "operasi",
    "iteratif_ms",
    "rekursif_ms",
    "catatan",
  ];
  const lines = [h.join(",")];
  sortResults(results).forEach((r) => {
    lines.push(
      [
        r.scenario,
        r.n,
        r.E,
        r.reach,
        r.depth,
        r.ops == null ? "" : r.ops,
        r.it && !r.it.overflow ? r.it.ms.toFixed(6) : "",
        r.rec && !r.rec.overflow ? r.rec.ms.toFixed(6) : r.rec ? "overflow" : "",
        '"' + noteFor(r).replace(/"/g, '""') + '"',
      ].join(",")
    );
  });
  return lines.join("\n");
}
