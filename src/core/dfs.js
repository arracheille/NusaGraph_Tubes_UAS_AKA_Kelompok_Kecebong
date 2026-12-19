/* ---------- DFS ---------- */
export const DFS = { stamp: 0, mark: null, sN: null, sP: null, edgeChecks: 0 };

export function prepare(g) {
  DFS.mark = new Int32Array(g.n);
  DFS.stamp = 0;
  DFS.sN = new Int32Array(g.n + 1);
  DFS.sP = new Int32Array(g.n + 1);
}

/* Iteratif: tumpukan eksplisit berisi (simpul, posisi tetangga berikutnya). Urutan kunjungan sama dengan rekursif. */
export function dfsIterative(g) {
  const off = g.off;
  const adj = g.adj;
  const mark = DFS.mark;
  const sN = DFS.sN;
  const sP = DFS.sP;
  const s = ++DFS.stamp;
  const st = g.start;
  let sp = 1;
  let vis = 1;
  let ec = 0;
  mark[st] = s;
  sN[0] = st;
  sP[0] = off[st];
  while (sp > 0) {
    const top = sp - 1;
    const u = sN[top];
    const p = sP[top];
    if (p < off[u + 1]) {
      sP[top] = p + 1;
      ec++;
      const v = adj[p];
      if (mark[v] !== s) {
        mark[v] = s;
        vis++;
        sN[sp] = v;
        sP[sp] = off[v];
        sp++;
      }
    } else {
      sp--;
    }
  }
  DFS.edgeChecks = ec;
  return vis;
}

/* Rekursif */
let R_off, R_adj, R_mark, R_s, R_vis, R_ec;
function dfsVisit(u) {
  R_mark[u] = R_s;
  R_vis++;
  for (let p = R_off[u], e = R_off[u + 1]; p < e; p++) {
    R_ec++;
    const v = R_adj[p];
    if (R_mark[v] !== R_s) dfsVisit(v);
  }
}

export function dfsRecursive(g) {
  R_off = g.off;
  R_adj = g.adj;
  R_mark = DFS.mark;
  R_s = ++DFS.stamp;
  R_vis = 0;
  R_ec = 0;
  dfsVisit(g.start);
  DFS.edgeChecks = R_ec;
  return R_vis;
}

/* Urutan kunjungan dan kedalaman tumpukan maksimum (tidak diukur waktunya). */
export function dfsOrder(g) {
  const off = g.off;
  const adj = g.adj;
  const n = g.n;
  const mark = new Uint8Array(n);
  const sN = new Int32Array(n + 1);
  const sP = new Int32Array(n + 1);
  const order = [];
  let sp = 1;
  let maxDepth = 1;
  mark[g.start] = 1;
  order.push(g.start);
  sN[0] = g.start;
  sP[0] = off[g.start];
  while (sp > 0) {
    const top = sp - 1;
    const u = sN[top];
    const p = sP[top];
    if (p < off[u + 1]) {
      sP[top] = p + 1;
      const v = adj[p];
      if (!mark[v]) {
        mark[v] = 1;
        order.push(v);
        sN[sp] = v;
        sP[sp] = off[v];
        sp++;
        if (sp > maxDepth) maxDepth = sp;
      }
    } else {
      sp--;
    }
  }
  return { order, maxDepth };
}

/* ---------- Pengukuran waktu ---------- */
const MIN_BATCH_MS = 4;

export function measure(fn, g, reps) {
  try {
    const vis = fn(g);
    const ec = DFS.edgeChecks;
    let k = 1;
    let dt = 0;
    for (;;) {
      const t0 = performance.now();
      for (let i = 0; i < k; i++) fn(g);
      dt = performance.now() - t0;
      if (dt >= MIN_BATCH_MS || k >= 1048576) break;
      k = dt < 0.2 ? k * 8 : k * 2;
    }
    const samples = [];
    for (let r = 0; r < reps; r++) {
      const t0 = performance.now();
      for (let i = 0; i < k; i++) fn(g);
      samples.push((performance.now() - t0) / k);
    }
    samples.sort((a, b) => a - b);
    return { ms: samples[samples.length >> 1], vis, ec };
  } catch (e) {
    if (e instanceof RangeError) return { overflow: true };
    throw e;
  }
}

/* algo: "iter" | "rec" | "both" */
export function runCase(g, algo, reps) {
  prepare(g);
  const o = dfsOrder(g);
  const row = {
    scenario: g.scenario,
    n: g.n,
    E: g.E,
    reach: o.order.length,
    depth: o.maxDepth,
    it: null,
    rec: null,
  };
  if (algo !== "rec") row.it = measure(dfsIterative, g, reps);
  if (algo !== "iter") row.rec = measure(dfsRecursive, g, reps);
  const ref = row.it || row.rec;
  row.ec = ref && !ref.overflow ? ref.ec : null;
  row.ops = row.ec == null ? null : row.reach + row.ec;
  row.mismatch = !!(
    row.it &&
    row.rec &&
    !row.it.overflow &&
    !row.rec.overflow &&
    (row.it.vis !== row.rec.vis || row.it.ec !== row.rec.ec)
  );
  return { row, order: o.order };
}
