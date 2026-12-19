import { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";
import { COLORS, cssVar, fmtInt, fmtMs } from "../utils/format.js";

Chart.register(...registerables);

export default function RuntimeChart({
  results,
  chartScenario,
  onChartScenarioChange,
  chartMetric,
  onChartMetricChange,
  chartLog,
  onChartLogChange,
  resizeVersion,
}) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;

    const rows = results
      .filter((r) => r.scenario === chartScenario)
      .sort((a, b) => a.n - b.n);

    const ink = cssVar("--ink");
    const muted = cssVar("--muted");
    const line = cssVar("--line");
    const navy = cssVar("--navy") || COLORS.start;
    const teal = cssVar("--teal") || COLORS.reach;

    const sets = [];
    if (chartMetric === "time") {
      sets.push({
        label: "Iteratif",
        color: navy,
        pts: rows
          .filter((r) => r.it && !r.it.overflow)
          .map((r) => ({ x: r.n, y: r.it.ms })),
      });
      sets.push({
        label: "Rekursif",
        color: teal,
        pts: rows
          .filter((r) => r.rec && !r.rec.overflow)
          .map((r) => ({ x: r.n, y: r.rec.ms })),
      });
      const ref = rows.filter((r) => r.it && !r.it.overflow);
      let num = 0;
      let den = 0;
      ref.forEach((r) => {
        const x = r.n + r.E;
        num += x * r.it.ms;
        den += x * x;
      });
      if (den > 0 && ref.length > 1) {
        const c = num / den;
        sets.push({
          label: "Acuan c·(V+E)",
          color: muted,
          dash: true,
          pts: rows.map((r) => ({ x: r.n, y: c * (r.n + r.E) })),
        });
      }
    } else {
      sets.push({
        label: "Operasi dasar terukur",
        color: navy,
        pts: rows
          .filter((r) => r.ops != null)
          .map((r) => ({ x: r.n, y: r.ops })),
      });
      sets.push({
        label: "Batas atas V + 2E",
        color: muted,
        dash: true,
        pts: rows.map((r) => ({ x: r.n, y: r.n + 2 * r.E })),
      });
    }

    if (chartLog) {
      sets.forEach((s) => {
        s.pts = s.pts.filter((p) => p.y > 0);
      });
    }

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    chartRef.current = new Chart(cv, {
      type: "scatter",
      data: {
        datasets: sets.map((s) => ({
          label: s.label,
          data: s.pts,
          showLine: true,
          borderColor: s.color,
          backgroundColor: s.color,
          borderDash: s.dash ? [6, 5] : [],
          pointRadius: s.dash ? 0 : 3.5,
          borderWidth: s.dash ? 1.5 : 2.4,
          tension: 0,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: "nearest", intersect: false },
        plugins: {
          legend: {
            labels: {
              color: ink,
              usePointStyle: true,
              pointStyle: "circle",
              boxWidth: 8,
              boxHeight: 8,
              padding: 16,
            },
          },
          tooltip: {
            callbacks: {
              label: (c) =>
                `${c.dataset.label}: ${
                  chartMetric === "time"
                    ? fmtMs(c.parsed.y)
                    : fmtInt(Math.round(c.parsed.y))
                }  (n = ${fmtInt(c.parsed.x)})`,
            },
          },
        },
        scales: {
          x: {
            type: "linear",
            title: {
              display: true,
              text: "Ukuran input n (jumlah destinasi)",
              color: muted,
            },
            ticks: { color: muted },
            grid: { color: line },
          },
          y: {
            type: chartLog ? "logarithmic" : "linear",
            beginAtZero: !chartLog,
            title: {
              display: true,
              text:
                chartMetric === "time"
                  ? "Waktu per eksekusi (ms)"
                  : "Jumlah operasi dasar",
              color: muted,
            },
            ticks: { color: muted },
            grid: { color: line },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [results, chartScenario, chartMetric, chartLog, resizeVersion]);

  return (
    <section className="card sec" aria-label="Grafik">
      <div className="toolbar">
        <h2>Grafik running time</h2>
        <div className="f">
          <label className="chk" htmlFor="chart-scenario">
            Skenario{" "}
            <select
              id="chart-scenario"
              value={chartScenario}
              onChange={(e) => onChartScenarioChange(e.target.value)}
            >
              <option value="avg">Rata-rata</option>
              <option value="best">Terbaik</option>
              <option value="worst">Terburuk</option>
            </select>
          </label>
          <label className="chk" htmlFor="chart-metric">
            Sumbu Y{" "}
            <select
              id="chart-metric"
              value={chartMetric}
              onChange={(e) => onChartMetricChange(e.target.value)}
            >
              <option value="time">Waktu (ms)</option>
              <option value="ops">Operasi dasar</option>
            </select>
          </label>
          <label className="chk" htmlFor="chart-log">
            <input
              type="checkbox"
              id="chart-log"
              checked={chartLog}
              onChange={(e) => onChartLogChange(e.target.checked)}
            />{" "}
            Skala log
          </label>
        </div>
      </div>
      <div className="chartbox" id="chart-box">
        <canvas
          ref={canvasRef}
          id="chart"
          role="img"
          aria-label="Grafik running time DFS iteratif dan rekursif"
        />
      </div>
      <p className="hint">
        Garis putus-putus adalah acuan teoretis. Untuk waktu, c·(V+E) dengan c
        dicocokkan ke data iteratif. Untuk operasi, batas atas V + 2E. Titik
        rekursif yang hilang berarti stack overflow.
      </p>
    </section>
  );
}
