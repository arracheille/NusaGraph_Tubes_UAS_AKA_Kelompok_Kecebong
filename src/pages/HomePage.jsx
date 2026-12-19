import { useEffect, useMemo, useRef } from "react";
import { SAMPLE_BASE } from "../data/dataset.js";
import { buildGraph } from "../core/graph.js";
import {
  ArrowRightIcon,
  BranchIcon,
  NodesIcon,
  PinIcon,
  RecurseIcon,
  StackIcon,
} from "../components/Icons.jsx";

const CITY_META = [
  {
    name: "Jakarta",
    desc: "Dari Monumen Nasional hingga Kota Tua dan kepulauan utara.",
  },
  {
    name: "Yogyakarta",
    desc: "Benteng, candi, kawasan Malioboro, sampai pantai selatan.",
  },
  {
    name: "Bandung",
    desc: "Kota kembang sampai dataran tinggi Lembang.",
  },
  {
    name: "Semarang",
    desc: "Kota lama, Lawang Sewu, sampai bukit dan danau.",
  },
  {
    name: "Surabaya",
    desc: "Taman kota, monumen, dan pesisir utara.",
  },
];

function CityMiniGraph({ cityName }) {
  const cvRef = useRef(null);

  const cityData = useMemo(() => {
    const items = SAMPLE_BASE.filter((d) => d.city === cityName);
    // Filter out extreme outlier coordinates like Pelabuhan Marina (lat ~1.08) for clean city cluster preview
    const lats = items.map((d) => d.lat).sort((a, b) => a - b);
    const lngs = items.map((d) => d.lng).sort((a, b) => a - b);
    const medLat = lats[Math.floor(lats.length / 2)];
    const medLng = lngs[Math.floor(lngs.length / 2)];
    const filtered = items.filter(
      (d) => Math.abs(d.lat - medLat) < 1.2 && Math.abs(d.lng - medLng) < 1.2
    );
    const base = filtered.length >= 2 ? filtered : items;
    return buildGraph({
      base,
      n: base.length,
      scenario: "avg",
      startBase: 0,
      radiusKm: 15,
      k: 5,
    });
  }, [cityName]);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv || !cityData) return;
    const draw = () => {
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h) return;
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#f8faf6";
      ctx.fillRect(0, 0, w, h);

      const g = cityData;
      const my = (lat) =>
        (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) /
        Math.PI;
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      const ys = new Float64Array(g.n);
      for (let i = 0; i < g.n; i++) {
        ys[i] = my(g.lat[i]);
        x0 = Math.min(x0, g.lng[i]);
        x1 = Math.max(x1, g.lng[i]);
        y0 = Math.min(y0, ys[i]);
        y1 = Math.max(y1, ys[i]);
      }
      const pad = 18;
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

      ctx.lineWidth = 0.85;
      ctx.strokeStyle = "rgba(63, 132, 148, 0.36)";
      ctx.beginPath();
      for (let u = 0; u < g.n; u++) {
        for (let p = g.off[u]; p < g.off[u + 1]; p++) {
          const v = g.adj[p];
          if (v > u) {
            ctx.moveTo(px[u], py[u]);
            ctx.lineTo(px[v], py[v]);
          }
        }
      }
      ctx.stroke();

      ctx.fillStyle = "#0e2e49";
      ctx.beginPath();
      for (let i = 0; i < g.n; i++) {
        const r = i === g.start ? 2.6 : 1.75;
        ctx.moveTo(px[i] + r, py[i]);
        ctx.arc(px[i], py[i], r, 0, Math.PI * 2);
      }
      ctx.fill();
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [cityData]);

  return (
    <canvas
      ref={cvRef}
      aria-label={`Pratinjau graf rute wisata ${cityName}`}
    />
  );
}

function HeroNetworkVisual() {
  const nodes = [
    { x: 52, y: 66, r: 2.2 },
    { x: 96, y: 92, r: 2.4 },
    { x: 112, y: 122, r: 2.1 },
    { x: 132, y: 82, r: 2.2 },
    { x: 162, y: 108, r: 2.3 },
    { x: 184, y: 62, r: 2.3 },
    { x: 214, y: 98, r: 2.1 },
    { x: 224, y: 132, r: 2.2 },
    { x: 252, y: 74, r: 2.4 },
    { x: 274, y: 112, r: 2.1 },
    { x: 300, y: 82, r: 2.3 },
    { x: 318, y: 128, r: 2.1 },
    { x: 342, y: 98, r: 2.4 },
    { x: 368, y: 132, r: 2.2 },
    { x: 386, y: 112, r: 2.0 },
  ];
  const cities = [
    { x: 102, y: 152, label: "Jakarta" },
    { x: 158, y: 152, label: "Bandung" },
    { x: 216, y: 152, label: "Semarang" },
    { x: 280, y: 152, label: "Yogyakarta" },
    { x: 340, y: 152, label: "Surabaya" },
  ];
  const edges = [
    [0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6],
    [6, 7], [6, 8], [7, 9], [8, 10], [9, 10], [10, 11],
    [10, 12], [11, 13], [12, 13], [12, 14], [13, 14],
    [3, 4], [5, 8], [8, 9], [9, 12],
  ];
  const cityLinks = [
    { x1: 96, y1: 92, x2: 102, y2: 152 },
    { x1: 112, y1: 122, x2: 102, y2: 152 },
    { x1: 162, y1: 108, x2: 158, y2: 152 },
    { x1: 224, y1: 132, x2: 216, y2: 152 },
    { x1: 274, y1: 112, x2: 280, y2: 152 },
    { x1: 318, y1: 128, x2: 280, y2: 152 },
    { x1: 342, y1: 98, x2: 340, y2: 152 },
    { x1: 368, y1: 132, x2: 340, y2: 152 },
    { x1: 102, y1: 152, x2: 158, y2: 152 },
    { x1: 158, y1: 152, x2: 216, y2: 152 },
    { x1: 216, y1: 152, x2: 280, y2: 152 },
    { x1: 280, y1: 152, x2: 340, y2: 152 },
  ];

  return (
    <div className="hero-visual" aria-hidden="true">
      <svg
        className="hero-map-svg"
        viewBox="0 0 430 210"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e6f0be" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#e6f0be" stopOpacity="0" />
          </radialGradient>
        </defs>

        {edges.map(([a, b], idx) => (
          <line
            key={`e-${idx}`}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            stroke="rgba(165, 206, 218, 0.34)"
            strokeWidth="1"
          />
        ))}

        {cityLinks.map((l, idx) => (
          <line
            key={`cl-${idx}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="rgba(220, 236, 198, 0.25)"
            strokeWidth="0.9"
            strokeDasharray="2 3"
          />
        ))}

        {nodes.map((n, idx) => (
          <circle
            key={`n-${idx}`}
            cx={n.x}
            cy={n.y}
            r={n.r}
            fill="rgba(210, 232, 238, 0.78)"
          />
        ))}

        {cities.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r="13" fill="url(#nodeGlow)" />
            <circle
              cx={c.x}
              cy={c.y}
              r="5.2"
              fill="#e6f0be"
              stroke="#0c2e48"
              strokeWidth="1.5"
            />
            <text
              x={c.x}
              y={c.y + 20}
              textAnchor="middle"
              fill="#dce8ef"
              fontSize="9.5"
              fontFamily="'IBM Plex Sans', sans-serif"
              fontWeight="500"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function HomePage({ onNavigate, onSelectCity }) {
  const cityStats = useMemo(() => {
    const map = {};
    SAMPLE_BASE.forEach((d) => {
      if (!map[d.city]) map[d.city] = { total: 0, cats: {}, firstIndex: -1 };
      map[d.city].total++;
      map[d.city].cats[d.cat] = (map[d.city].cats[d.cat] || 0) + 1;
    });
    SAMPLE_BASE.forEach((d, idx) => {
      if (map[d.city].firstIndex < 0) map[d.city].firstIndex = idx;
    });
    return CITY_META.map((meta) => {
      const info = map[meta.name] || { total: 0, cats: {}, firstIndex: 0 };
      const topCats = Object.entries(info.cats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2);
      return {
        ...meta,
        total: info.total,
        topCats,
        firstIndex: info.firstIndex,
      };
    });
  }, []);

  return (
    <div>
      {/* Hero Band */}
      <section className="hero-band">
        <div className="wrap">
          <div className="hero-grid">
            <div>
              <div className="hero-pill">
                <PinIcon size={13} />
                <span>Analisis Kompleksitas Algoritma</span>
              </div>
              <h1 className="hero-title">
                <span className="hero-brand">NusaGraph</span> —
                <br />
                Dari Satu Destinasi Nusantara, Sejauh Mana Bisa Melangkah?
              </h1>
              <p className="hero-sub">
                Mengubah data destinasi menjadi jaringan rute interaktif untuk
                menguji efisiensi DFS iteratif dan rekursif pada berbagai
                skenario.
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="pill-lime"
                  onClick={() => onNavigate("/testing")}
                >
                  <span>Mulai pengujian</span>
                  <ArrowRightIcon size={15} />
                </button>
                <button
                  type="button"
                  className="pill-ghost"
                  onClick={() => onNavigate("/analisis")}
                >
                  Baca analisis kompleksitas
                </button>
              </div>
            </div>

            <HeroNetworkVisual />
          </div>
        </div>

        <div className="hero-stats">
          <div className="wrap">
            <div className="hero-stats-grid">
              <div className="hero-stat">
                <b>5</b>
                <span>kota besar di Indonesia</span>
              </div>
              <div className="hero-stat">
                <b>437</b>
                <span>destinasi wisata</span>
              </div>
              <div className="hero-stat">
                <b>2</b>
                <span>versi DFS dibandingkan</span>
              </div>
              <div className="hero-stat">
                <b>O(V + E)</b>
                <span>kompleksitas waktu</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Kerja */}
      <section className="home-section">
        <div className="wrap">
          <div className="eyebrow">Cara kerja</div>
          <h2 className="section-heading">
            Dari daftar tempat wisata menjadi graf yang bisa dijelajahi
          </h2>
          <p className="section-sub">
            Platform analisis graf geografis untuk mengukur kompleksitas waktu
            O(V + E) pada jaringan destinasi wisata di 5 kota besar Indonesia.
          </p>

          <div className="steps-grid">
            <article className="step-card">
              <div className="step-card-top">
                <span className="step-icon">
                  <PinIcon size={19} />
                </span>
                <span className="step-num">01</span>
              </div>
              <h3>Destinasi menjadi simpul</h3>
              <p>
                Setiap destinasi wisata pada dataset diubah menjadi simpul (V)
                dengan koordinat lintang dan bujurnya.
              </p>
            </article>

            <article className="step-card">
              <div className="step-card-top">
                <span className="step-icon">
                  <NodesIcon size={19} />
                </span>
                <span className="step-num">02</span>
              </div>
              <h3>Kedekatan menjadi sisi</h3>
              <p>
                Tiap destinasi dihubungkan ke paling banyak k destinasi terdekat
                dalam radius tertentu membentuk sisi (E).
              </p>
            </article>

            <article className="step-card">
              <div className="step-card-top">
                <span className="step-icon">
                  <BranchIcon size={19} />
                </span>
                <span className="step-num">03</span>
              </div>
              <h3>DFS menjelajah</h3>
              <p>
                Dari satu titik awal, DFS iteratif dan rekursif menelusuri semua
                destinasi yang dapat dicapai lalu waktunya diukur.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Cakupan Data (Lime band) */}
      <section className="home-section-lime">
        <div className="wrap">
          <div className="eyebrow">Cakupan data</div>
          <h2 className="section-heading">
            Lima gugus destinasi, satu pertanyaan yang sama
          </h2>
          <p className="section-sub">
            Kota yang berjauhan otomatis terpisah menjadi komponen graf sendiri:
            penelusuran dari Jakarta tidak akan sampai ke Bandung.
          </p>

          <div className="cities-grid">
            {cityStats.map((city) => (
              <button
                type="button"
                key={city.name}
                className="city-card"
                onClick={() => onSelectCity(city.firstIndex)}
              >
                <div className="city-preview">
                  <CityMiniGraph cityName={city.name} />
                </div>
                <div className="city-header">
                  <h3>{city.name}</h3>
                  <span className="city-count">{city.total} destinasi</span>
                </div>
                <p className="city-desc">{city.desc}</p>
                <div className="city-tags">
                  {city.topCats.map(([catName, count]) => (
                    <span className="city-tag" key={catName}>
                      {catName} · {count}
                    </span>
                  ))}
                </div>
              </button>
            ))}

            <div className="city-cta-card">
              <div>
                <h3>Pilih titik awalmu</h3>
                <p>
                  Mulai dari Monumen Nasional atau klik destinasi mana pun di
                  peta, lalu lihat seberapa jauh jangkauannya.
                </p>
              </div>
              <button
                type="button"
                className="pill-lime"
                onClick={() => onNavigate("/testing")}
              >
                <span>Ke halaman Testing</span>
                <ArrowRightIcon size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dua Versi, Satu Hasil */}
      <section className="home-section">
        <div className="wrap">
          <div className="eyebrow">Dua versi, satu hasil</div>
          <h2 className="section-heading">
            Iteratif dan rekursif menempuh rute yang sama
          </h2>

          <div className="compare-grid" style={{ marginTop: "28px" }}>
            <article className="compare-card">
              <span className="compare-icon navy">
                <StackIcon size={19} />
              </span>
              <h3>DFS iteratif</h3>
              <p>
                Memakai tumpukan eksplisit berukuran O(V) di heap. Tetap selesai
                pada rantai 10.000 destinasi.
              </p>
            </article>

            <article className="compare-card">
              <span className="compare-icon teal">
                <RecurseIcon size={19} />
              </span>
              <h3>DFS rekursif</h3>
              <p>
                Memakai call stack sedalam jalur penelusuran. Ringkas, tetapi
                pada rantai besar bisa gagal dengan stack overflow.
              </p>
            </article>
          </div>

          <div className="lime-banner">
            <div>
              <div className="lime-banner-formula">
                C(G) = R + 2E<sub>R</sub> ≤ V + 2E ∈ O(V + E)
              </div>
              <p className="lime-banner-sub">
                Jumlah operasi kedua versi selalu sama; selisih waktu berasal
                dari overhead implementasi.
              </p>
            </div>
            <button
              type="button"
              className="pill-navy"
              onClick={() => onNavigate("/analisis")}
            >
              <span>Lihat penurunannya</span>
              <ArrowRightIcon size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
