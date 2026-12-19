import { PlayIcon } from "./Icons.jsx";

const SIZE_PRESETS = [
  { label: "Kecil", value: "1, 10, 20, 50, 100, 250, 500, 1000" },
  {
    label: "Sampai 10.000",
    value: "1, 10, 20, 50, 100, 250, 500, 1000, 2500, 5000, 10000",
  },
  { label: "Ringkas", value: "1, 10, 100, 1000, 5000, 10000" },
];

export default function ControlPanel({
  algo,
  onAlgoChange,
  nValue,
  onNChange,
  scenario,
  onScenarioChange,
  startBase,
  onStartChange,
  base,
  radiusKm,
  onRadiusChange,
  k,
  onKChange,
  reps,
  onRepsChange,
  sizesText,
  onSizesChange,
  running,
  isBenching,
  progress,
  busyText,
  onRunSingle,
  onRunBench,
  onStopBench,
}) {
  return (
    <section className="card" aria-label="Kontrol">
      <h2>Pengaturan</h2>
      <p className="hint" style={{ margin: "0 0 14px" }}>
        Simpul = destinasi wisata. Sisi = rute ke k destinasi terdekat dalam
        radius.
      </p>

      <div className="field">
        <span className="lab" id="lab-algo">
          Algoritma
        </span>
        <div className="seg" role="radiogroup" aria-labelledby="lab-algo">
          <input
            type="radio"
            name="algo"
            id="algo-iter"
            value="iter"
            checked={algo === "iter"}
            onChange={(e) => onAlgoChange(e.target.value)}
          />
          <label htmlFor="algo-iter">Iteratif</label>
          <input
            type="radio"
            name="algo"
            id="algo-rec"
            value="rec"
            checked={algo === "rec"}
            onChange={(e) => onAlgoChange(e.target.value)}
          />
          <label htmlFor="algo-rec">Rekursif</label>
          <input
            type="radio"
            name="algo"
            id="algo-both"
            value="both"
            checked={algo === "both"}
            onChange={(e) => onAlgoChange(e.target.value)}
          />
          <label htmlFor="algo-both">Keduanya</label>
        </div>
      </div>

      <div className="row2 field">
        <div>
          <label htmlFor="in-n">Ukuran input n</label>
          <input
            type="number"
            id="in-n"
            min="1"
            max="10000"
            value={nValue}
            onChange={(e) => onNChange(e.target.value)}
          />
          <p className="hint">Jumlah destinasi, 1–10.000</p>
        </div>
        <div>
          <label htmlFor="in-scenario">Skenario graf</label>
          <select
            id="in-scenario"
            value={scenario}
            onChange={(e) => onScenarioChange(e.target.value)}
          >
            <option value="avg">Rata-rata</option>
            <option value="best">Terbaik</option>
            <option value="worst">Terburuk</option>
          </select>
          <p className="hint">Terbaik: titik awal terisolasi. Terburuk: rantai.</p>
        </div>
      </div>

      <div className="field">
        <label htmlFor="in-start">Titik awal</label>
        <select
          id="in-start"
          value={String(Math.min(startBase, Math.min(base.length, 600) - 1))}
          disabled={scenario === "worst"}
          onChange={(e) => onStartChange(parseInt(e.target.value, 10) || 0)}
        >
          {base.slice(0, 600).map((b, i) => (
            <option key={i} value={String(i)}>
              {b.name} · {b.city}
            </option>
          ))}
        </select>
        <p className="hint">Atau klik sebuah destinasi di peta.</p>
      </div>

      <div className="row3 field">
        <div>
          <label htmlFor="in-radius">Radius (km)</label>
          <input
            type="number"
            id="in-radius"
            min="1"
            max="200"
            value={radiusKm}
            onChange={(e) => onRadiusChange(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="in-k">Tetangga (k)</label>
          <input
            type="number"
            id="in-k"
            min="1"
            max="8"
            value={k}
            onChange={(e) => onKChange(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="in-reps">Ulangan ukur</label>
          <input
            type="number"
            id="in-reps"
            min="1"
            max="15"
            value={reps}
            onChange={(e) => onRepsChange(e.target.value)}
          />
        </div>
      </div>

      <div className="btns field">
        <button
          className="primary full-btn"
          id="btn-run"
          type="button"
          disabled={running}
          onClick={onRunSingle}
        >
          <PlayIcon size={13} />
          <span>Jalankan DFS</span>
        </button>
      </div>

      <h3>Benchmark beberapa ukuran</h3>
      <div className="field">
        <label htmlFor="in-sizes">Daftar ukuran n (pisahkan koma)</label>
        <input
          type="text"
          className="mono"
          id="in-sizes"
          value={sizesText}
          onChange={(e) => onSizesChange(e.target.value)}
        />
        <div className="chips">
          {SIZE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              className="small"
              type="button"
              onClick={() => onSizesChange(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <div className="btns">
        <button
          className="teal-btn full-btn"
          id="btn-bench"
          type="button"
          disabled={running}
          onClick={onRunBench}
        >
          <PlayIcon size={13} />
          <span>Jalankan benchmark</span>
        </button>
        <button
          className="full-btn"
          id="btn-stop"
          type="button"
          hidden={!(running && isBenching)}
          onClick={onStopBench}
        >
          Hentikan
        </button>
      </div>
      <div className="busy" id="busy" hidden={!running}>
        <div className="bar">
          <i id="progress" style={{ width: `${progress}%` }} />
        </div>
        <p className="hint" id="busy-text">
          {busyText}
        </p>
      </div>
    </section>
  );
}
