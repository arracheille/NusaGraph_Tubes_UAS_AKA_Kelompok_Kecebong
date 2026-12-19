import { useCallback, useEffect, useRef, useState } from "react";
import { COLORS, cssVar, fmtInt } from "../utils/format.js";
import { ExpandIcon, PlayIcon } from "./Icons.jsx";

const DEFAULT_HINT =
  "Arahkan kursor ke titik untuk melihat nama. Klik destinasi asli untuk menjadikannya titik awal.";

export default function MapPanel({
  graph,
  order,
  rank,
  row,
  focus,
  onToggleFocus,
  animState,
  onReplayAnim,
  onPickStart,
  onToast,
  resizeVersion,
}) {
  const cvRef = useRef(null);
  const projRef = useRef(null);
  const ptsRef = useRef(null);
  const revealRef = useRef(0);
  const rafRef = useRef(0);
  const [hint, setHint] = useState(DEFAULT_HINT);

  const describeNode = useCallback(
    (i) => {
      if (!graph || !rank) return DEFAULT_HINT;
      const st =
        i === graph.start
          ? "titik awal"
          : rank[i] >= 0
            ? `terjangkau (urutan ke-${rank[i] + 1})`
            : "tidak terjangkau";
      return `${graph.name[i]} · ${graph.city[i]} · ${st}`;
    },
    [graph, rank]
  );

  const handlePickNode = useCallback(
    (i) => {
      if (!graph) return;
      const b = graph.baseIdx[i];
      if (b < 0) {
        onToast("Pilih destinasi asli (bukan sintetis) sebagai titik awal.", true);
        return;
      }
      if (graph.scenario === "worst") {
        onToast("Skenario rantai selalu mulai dari simpul paling barat.", true);
        return;
      }
      onPickStart(b);
    },
    [graph, onPickStart, onToast]
  );

  const renderCanvas = useCallback(
    (revealCount) => {
      const g = graph;
      const cv = cvRef.current;
      if (!g || !cv || !rank) return;
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h) return;

      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = cssVar("--map");
      ctx.fillRect(0, 0, w, h);

      const foc = focus && order.length >= 2;
      let P = projRef.current;
      if (!P || P.g !== g || P.w !== w || P.h !== h || P.foc !== foc) {
        const my = (lat) =>
          (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) /
          Math.PI;
        let x0 = Infinity;
        let x1 = -Infinity;
        let y0 = Infinity;
        let y1 = -Infinity;
        const ys = new Float64Array(g.n);
        for (let i = 0; i < g.n; i++) ys[i] = my(g.lat[i]);
        const sub = foc ? order : null;
        const cnt = foc ? sub.length : g.n;
        for (let k = 0; k < cnt; k++) {
          const i = foc ? sub[k] : k;
          x0 = Math.min(x0, g.lng[i]);
          x1 = Math.max(x1, g.lng[i]);
          y0 = Math.min(y0, ys[i]);
          y1 = Math.max(y1, ys[i]);
        }
        const pad = 56;
        const dx = Math.max(x1 - x0, 0.02);
        const dy = Math.max(y1 - y0, 0.02);
        const s = Math.min((w - 2 * pad) / dx, (h - 2 * pad) / dy);
        const ox = (w - dx * s) / 2;
        const oy = (h - dy * s) / 2;
        const px = new Float32Array(g.n);
        const py = new Float32Array(g.n);
        for (let i = 0; i < g.n; i++) {
          px[i] = ox + (g.lng[i] - x0) * s;
          py[i] = h - (oy + (ys[i] - y0) * s);
        }
        P = { g, w, h, px, py, foc };
        projRef.current = P;
      }

      const { px, py } = P;
      const n = g.n;
      const on = (i) => rank[i] >= 0 && rank[i] < revealCount;
      const r = n > 3000 ? 1.6 : n > 600 ? 2.4 : 4;

      ctx.lineWidth = 1;
      ctx.strokeStyle = cssVar("--edge");
      ctx.beginPath();
      for (let u = 0; u < n; u++) {
        for (let p = g.off[u]; p < g.off[u + 1]; p++) {
          const v = g.adj[p];
          if (v > u && !(on(u) && on(v))) {
            ctx.moveTo(px[u], py[u]);
            ctx.lineTo(px[v], py[v]);
          }
        }
      }
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = COLORS.reach;
      ctx.beginPath();
      for (let u = 0; u < n; u++) {
        if (on(u)) {
          for (let p = g.off[u]; p < g.off[u + 1]; p++) {
            const v = g.adj[p];
            if (v > u && on(v)) {
              ctx.moveTo(px[u], py[u]);
              ctx.lineTo(px[v], py[v]);
            }
          }
        }
      }
      ctx.stroke();

      ctx.fillStyle = COLORS.other;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        if (!on(i)) {
          ctx.moveTo(px[i] + r, py[i]);
          ctx.arc(px[i], py[i], r, 0, 6.2832);
        }
      }
      ctx.fill();

      ctx.fillStyle = COLORS.reach;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        if (on(i) && i !== g.start) {
          ctx.moveTo(px[i] + r + 1, py[i]);
          ctx.arc(px[i], py[i], r + 1, 0, 6.2832);
        }
      }
      ctx.fill();

      ctx.fillStyle = COLORS.start;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px[g.start], py[g.start], r + 4, 0, 6.2832);
      ctx.fill();
      ctx.stroke();

      if (n <= 80) {
        ctx.font = "11px 'IBM Plex Sans', sans-serif";
        ctx.fillStyle = cssVar("--ink");
        ctx.textBaseline = "middle";
        const boxes = [];
        const lblOrder = Array.from({ length: n }, (_, i) => i).sort((a, b) =>
          a === g.start ? -1 : b === g.start ? 1 : 0
        );
        for (const i of lblOrder) {
          if (g.baseIdx[i] < 0 || (n > 45 && i !== g.start)) continue;
          const txt = g.name[i].replace(/\(.*\)/, "").trim().slice(0, 24);
          const tw = ctx.measureText(txt).width;
          const y = py[i];
          if (px[i] < 0 || px[i] > w || y < 0 || y > h) continue;
          let x = px[i] + r + 5;
          if (x + tw > w - 4) x = px[i] - r - 5 - tw;
          if (
            boxes.some(
              (b) => x < b[0] + b[2] && x + tw > b[0] && Math.abs(y - b[1]) < 12
            )
          ) {
            continue;
          }
          boxes.push([x, y, tw]);
          ctx.fillText(txt, x, y);
        }
      }
      ptsRef.current = { px, py };
    },
    [graph, order, rank, focus]
  );

  // Trigger reveal animation or immediate draw when graph/animState changes
  useEffect(() => {
    if (!graph) return;
    cancelAnimationFrame(rafRef.current);
    const total = order.length;
    const draw = (rv) => {
      revealRef.current = rv;
      renderCanvas(rv);
    };

    if (!animState.animate || total > 1500) {
      rafRef.current = 0;
      draw(total);
      return;
    }
    const t0 = performance.now();
    const dur = Math.min(5000, 600 + total * 90);
    draw(0);
    const step = (now) => {
      const rv = Math.min(total, Math.floor(((now - t0) / dur) * (total + 1)));
      draw(rv);
      if (rv < total) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [graph, order, animState, renderCanvas]);

  // Redraw on resize / focus change without re-animating
  useEffect(() => {
    if (!graph) return;
    projRef.current = null;
    if (rafRef.current) return;
    renderCanvas(revealRef.current || order.length);
  }, [resizeVersion, focus, graph, order.length, renderCanvas]);

  const nearest = (mx, my) => {
    const P = ptsRef.current;
    if (!P || !graph) return -1;
    let best = -1;
    let bd = 14 * 14;
    for (let i = 0; i < graph.n; i++) {
      const dx = P.px[i] - mx;
      const dy = P.py[i] - my;
      const d = dx * dx + dy * dy;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };

  const handleMouseMove = (e) => {
    const cv = cvRef.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const i = nearest(e.clientX - r.left, e.clientY - r.top);
    cv.style.cursor = i >= 0 ? "pointer" : "default";
    setHint(i >= 0 ? describeNode(i) : DEFAULT_HINT);
  };

  const handleClick = (e) => {
    const cv = cvRef.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const i = nearest(e.clientX - r.left, e.clientY - r.top);
    if (i >= 0) handlePickNode(i);
  };

  const caption =
    graph && row
      ? `Titik awal: ${graph.name[graph.start]}. ${fmtInt(row.reach)} dari ${fmtInt(graph.n)} destinasi terjangkau.${
          graph.scenario === "worst"
            ? " Skenario rantai memakai garis lurus buatan antar destinasi yang diurutkan dari barat ke timur."
            : ""
        }`
      : "";

  return (
    <section className="card" aria-label="Peta">
      <div className="mapbar">
        <div>
          <h2>Peta jangkauan</h2>
          <span className="hint" id="map-engine">
            Peta bawaan
          </span>
        </div>
        <div className="btns">
          <button
            className="small"
            id="btn-focus"
            type="button"
            onClick={onToggleFocus}
          >
            <ExpandIcon size={12} />
            <span>{focus ? "Tampilkan semua" : "Fokus ke jangkauan"}</span>
          </button>
          <button
            className="small"
            id="btn-anim"
            type="button"
            onClick={onReplayAnim}
          >
            <PlayIcon size={12} />
            <span>Putar penelusuran</span>
          </button>
        </div>
      </div>
      <div className="mapbox">
        <canvas
          ref={cvRef}
          id="cv"
          role="img"
          aria-label="Peta graf destinasi wisata dan destinasi yang terjangkau"
          onMouseMove={handleMouseMove}
          onClick={handleClick}
        />
        <div className="legend">
          <span style={{ "--c": COLORS.start }}>Titik awal</span>
          <span style={{ "--c": COLORS.reach }}>Terjangkau</span>
          <span style={{ "--c": COLORS.other }}>Tidak terjangkau</span>
        </div>
        <div id="maphint">{hint}</div>
      </div>
      <p className="cap" id="map-caption">
        {caption}
      </p>
    </section>
  );
}
