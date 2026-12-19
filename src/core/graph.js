/* ---------- Pembentukan graf ---------- */
export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function orderBase(base, startBase) {
  const byCity = new Map();
  base.forEach((b, i) => {
    if (i === startBase) return;
    if (!byCity.has(b.city)) byCity.set(b.city, []);
    byCity.get(b.city).push(i);
  });
  const lists = [...byCity.values()];
  const out = [startBase];
  for (let k = 0, more = true; more; k++) {
    more = false;
    for (const l of lists) {
      if (k < l.length) {
        out.push(l[k]);
        more = true;
      }
    }
  }
  return out;
}

/* n simpul: destinasi asli lebih dulu (titik awal di indeks 0), sisanya sintetis di sekitar destinasi asli. */
export function makeNodes(base, n, startBase) {
  const ord = orderBase(base, startBase);
  const lat = new Float64Array(n);
  const lng = new Float64Array(n);
  const baseIdx = new Int32Array(n);
  const name = new Array(n);
  const city = new Array(n);
  const rnd = mulberry32(20262027);
  const gauss = () => {
    let u = 0;
    for (let k = 0; k < 6; k++) u += rnd();
    return (u - 3) * 0.085;
  };
  for (let i = 0; i < n; i++) {
    if (i < ord.length) {
      const b = base[ord[i]];
      lat[i] = b.lat;
      lng[i] = b.lng;
      name[i] = b.name;
      city[i] = b.city;
      baseIdx[i] = ord[i];
    } else {
      const b = base[Math.floor(rnd() * base.length)];
      lat[i] = b.lat + gauss();
      lng[i] = b.lng + gauss();
      name[i] = "Destinasi sintetis " + (i - ord.length + 1);
      city[i] = b.city;
      baseIdx[i] = -1;
    }
  }
  return { n, lat, lng, name, city, baseIdx };
}

/* Tiap simpul terhubung ke paling banyak K (bawaan 5) tetangga terdekat dalam radius (km); sisi tidak berarah. */
export function knnEdges(nd, radiusKm, K, skip) {
  const n = nd.n;
  const lat = nd.lat;
  const lng = nd.lng;
  const cell = Math.max(radiusKm / 105, 0.005);
  const grid = new Map();
  const cx = new Int32Array(n);
  const cy = new Int32Array(n);
  const cosL = new Float64Array(n);
  const key = (a, b) => a * 1000003 + b;
  for (let i = 0; i < n; i++) {
    cx[i] = Math.floor(lng[i] / cell);
    cy[i] = Math.floor(lat[i] / cell);
    cosL[i] = Math.cos((lat[i] * Math.PI) / 180);
    if (i === skip) continue;
    const k = key(cx[i], cy[i]);
    let a = grid.get(k);
    if (!a) grid.set(k, (a = []));
    a.push(i);
  }
  const seen = new Set();
  const A = [];
  const B = [];
  const bd = new Float64Array(K);
  const bi = new Int32Array(K);
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    let cnt = 0;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const a = grid.get(key(cx[i] + dx, cy[i] + dy));
        if (!a) continue;
        for (let t = 0; t < a.length; t++) {
          const j = a[t];
          if (j === i) continue;
          const ex = (lng[i] - lng[j]) * cosL[i] * 111.32;
          const ey = (lat[i] - lat[j]) * 110.57;
          const d = Math.sqrt(ex * ex + ey * ey);
          if (d > radiusKm) continue;
          if (cnt < K) {
            let p = cnt++;
            while (p > 0 && bd[p - 1] > d) {
              bd[p] = bd[p - 1];
              bi[p] = bi[p - 1];
              p--;
            }
            bd[p] = d;
            bi[p] = j;
          } else if (d < bd[K - 1]) {
            let p = K - 1;
            while (p > 0 && bd[p - 1] > d) {
              bd[p] = bd[p - 1];
              bi[p] = bi[p - 1];
              p--;
            }
            bd[p] = d;
            bi[p] = j;
          }
        }
      }
    }
    for (let t = 0; t < cnt; t++) {
      const j = bi[t];
      const lo = i < j ? i : j;
      const hi = i < j ? j : i;
      const k = lo * n + hi;
      if (!seen.has(k)) {
        seen.add(k);
        A.push(lo);
        B.push(hi);
      }
    }
  }
  return { A, B };
}

export function toCSR(n, A, B) {
  const off = new Int32Array(n + 1);
  const E = A.length;
  for (let e = 0; e < E; e++) {
    off[A[e] + 1]++;
    off[B[e] + 1]++;
  }
  for (let i = 0; i < n; i++) off[i + 1] += off[i];
  const adj = new Int32Array(2 * E);
  const cur = off.slice(0, n);
  for (let e = 0; e < E; e++) {
    adj[cur[A[e]]++] = B[e];
    adj[cur[B[e]]++] = A[e];
  }
  return { off, adj, E };
}

/* scenario: "avg" (graf geografis), "best" (titik awal terisolasi), "worst" (rantai: kedalaman = n) */
export function buildGraph(opts) {
  const { base, n, scenario, startBase, radiusKm } = opts;
  const K = opts.k || 5;
  let nd = makeNodes(base, n, startBase);
  let A, B;
  if (scenario === "worst") {
    const perm = Array.from({ length: n }, (_, i) => i).sort(
      (a, b) => nd.lng[a] - nd.lng[b] || a - b
    );
    nd = {
      n,
      lat: Float64Array.from(perm, (i) => nd.lat[i]),
      lng: Float64Array.from(perm, (i) => nd.lng[i]),
      name: perm.map((i) => nd.name[i]),
      city: perm.map((i) => nd.city[i]),
      baseIdx: Int32Array.from(perm, (i) => nd.baseIdx[i]),
    };
    A = [];
    B = [];
    for (let i = 0; i + 1 < n; i++) {
      A.push(i);
      B.push(i + 1);
    }
  } else {
    ({ A, B } = knnEdges(nd, radiusKm, K, scenario === "best" ? 0 : -1));
  }
  const { off, adj, E } = toCSR(n, A, B);
  return {
    n,
    E,
    off,
    adj,
    start: 0,
    scenario,
    lat: nd.lat,
    lng: nd.lng,
    name: nd.name,
    city: nd.city,
    baseIdx: nd.baseIdx,
  };
}
