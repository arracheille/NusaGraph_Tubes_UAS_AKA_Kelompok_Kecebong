import ControlPanel from "../components/ControlPanel.jsx";
import MapPanel from "../components/MapPanel.jsx";
import SummaryTiles from "../components/SummaryTiles.jsx";
import VisitOrder from "../components/VisitOrder.jsx";
import ResultsTable from "../components/ResultsTable.jsx";
import RuntimeChart from "../components/RuntimeChart.jsx";
import { ArrowRightIcon } from "../components/Icons.jsx";
import { clamp } from "../utils/format.js";

export default function TestingPage({
  onNavigate,
  controlProps,
  mapProps,
  currentRun,
  reps,
  results,
  onClearResults,
  onToast,
  chartScenario,
  onChartScenarioChange,
  chartMetric,
  onChartMetricChange,
  chartLog,
  onChartLogChange,
  resizeVersion,
}) {
  return (
    <div className="wrap testing-wrap">
      <div className="page-head">
        <div className="eyebrow">
          Tugas Besar Analisis Kompleksitas Algoritma · Ganjil 2026/2027
        </div>
        <h1>DFS rute destinasi wisata: iteratif dan rekursif</h1>
        <p>
          Telusuri semua destinasi yang dapat dijangkau dari satu titik awal
          pada graf rute wisata, lalu bandingkan running time dan jumlah operasi
          kedua versi DFS untuk berbagai ukuran input.
        </p>
      </div>

      <div className="grid">
        <ControlPanel {...controlProps} />
        <MapPanel {...mapProps} />
      </div>

      <SummaryTiles row={currentRun.row} reps={clamp(reps, 1, 15, 5)} />

      <VisitOrder graph={currentRun.graph} order={currentRun.order} />

      <ResultsTable
        results={results}
        onClear={onClearResults}
        onToast={onToast}
      />

      <RuntimeChart
        results={results}
        chartScenario={chartScenario}
        onChartScenarioChange={onChartScenarioChange}
        chartMetric={chartMetric}
        onChartMetricChange={onChartMetricChange}
        chartLog={chartLog}
        onChartLogChange={onChartLogChange}
        resizeVersion={resizeVersion}
      />

      <button
        type="button"
        className="lime-banner lime-banner-link"
        onClick={() => onNavigate("/analisis")}
      >
        <div>
          <div className="lime-banner-title">Analisis kompleksitas</div>
          <p className="lime-banner-sub">
            Penurunan O(V + E), kasus terbaik/rata-rata/terburuk, relasi
            rekurensi, dan pseudocode kedua versi DFS.
          </p>
        </div>
        <span className="lime-banner-arrow">
          <ArrowRightIcon size={20} />
        </span>
      </button>

      <div className="testing-footnote">
        Data: Indonesia Tourism Destination Dataset (Kaggle), file
        tourism_with_id.csv, 437 destinasi di Jakarta, Yogyakarta, Bandung,
        Semarang dan Surabaya, dipakai apa adanya (termasuk beberapa koordinat
        yang tampak keliru di dataset, misalnya Pelabuhan Marina). Untuk n di
        atas 437, destinasi tambahan dibangkitkan sintetis di sekitar destinasi
        asli. Pengukuran waktu bergantung pada perangkat dan browser.
      </div>
    </div>
  );
}
