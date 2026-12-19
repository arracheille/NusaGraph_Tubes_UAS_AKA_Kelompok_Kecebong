import { useRef, useState } from "react";
import {
  SCEN,
  fmtInt,
  fmtMs,
  noteFor,
  resultsCSV,
  sortResults,
} from "../utils/format.js";
import { CopyIcon, TrashIcon } from "./Icons.jsx";

export default function ResultsTable({ results, onClear, onToast }) {
  const [csvFallback, setCsvFallback] = useState("");
  const [showCsv, setShowCsv] = useState(false);
  const taRef = useRef(null);

  const rows = sortResults(results);

  const handleCopy = async () => {
    const csv = resultsCSV(results);
    try {
      await navigator.clipboard.writeText(csv);
      onToast("Tabel hasil disalin sebagai CSV.", false);
      setShowCsv(false);
    } catch {
      setCsvFallback(csv);
      setShowCsv(true);
      onToast(
        "Salin otomatis ditolak. Teks CSV ditampilkan, salin secara manual.",
        true
      );
      requestAnimationFrame(() => {
        if (taRef.current) {
          taRef.current.focus();
          taRef.current.select();
        }
      });
    }
  };

  return (
    <section className="card sec" aria-label="Tabel perbandingan">
      <div className="toolbar">
        <div>
          <h2>Tabel perbandingan running time</h2>
          <p className="hint" style={{ margin: 0 }}>
            Waktu adalah median per eksekusi. Operasi dasar = kunjungan simpul +
            pemeriksaan sisi.
          </p>
        </div>
        <div className="btns">
          <button
            className="small"
            id="btn-copy"
            type="button"
            onClick={handleCopy}
          >
            <CopyIcon size={12} />
            <span>Salin sebagai CSV</span>
          </button>
          <button
            className="small"
            id="btn-clear"
            type="button"
            onClick={onClear}
          >
            <TrashIcon size={12} />
            <span>Hapus hasil</span>
          </button>
        </div>
      </div>
      <div className="tblwrap">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Skenario</th>
              <th className="num">n (V)</th>
              <th className="num">Sisi (E)</th>
              <th className="num">Terjangkau</th>
              <th className="num">Kedalaman</th>
              <th className="num">Operasi</th>
              <th className="num">Iteratif</th>
              <th className="num">Rekursif</th>
              <th className="num">Rekursif/Iteratif</th>
              <th>Catatan</th>
            </tr>
          </thead>
          <tbody id="tbl-body">
            {!rows.length ? (
              <tr>
                <td colSpan={11} className="empty">
                  Belum ada hasil. Jalankan DFS atau benchmark.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => {
                const it = r.it
                  ? r.it.overflow
                    ? "gagal"
                    : fmtMs(r.it.ms)
                  : "—";
                const ratio =
                  r.it &&
                  r.rec &&
                  !r.it.overflow &&
                  !r.rec.overflow &&
                  r.it.ms > 0
                    ? (r.rec.ms / r.it.ms).toFixed(2) + "×"
                    : "—";

                return (
                  <tr key={`${r.scenario}-${r.n}`}>
                    <td>{i + 1}</td>
                    <td>{SCEN[r.scenario].split(" (")[0]}</td>
                    <td className="num">{fmtInt(r.n)}</td>
                    <td className="num">{fmtInt(r.E)}</td>
                    <td className="num">{fmtInt(r.reach)}</td>
                    <td className="num">{fmtInt(r.depth)}</td>
                    <td className="num">
                      {r.ops == null ? "—" : fmtInt(r.ops)}
                    </td>
                    <td className="num">{it}</td>
                    <td className="num">
                      {r.rec ? (
                        r.rec.overflow ? (
                          <span className="bad">overflow</span>
                        ) : (
                          fmtMs(r.rec.ms)
                        )
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="num">{ratio}</td>
                    <td className="note">{noteFor(r)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <textarea
        ref={taRef}
        id="csv-text"
        hidden={!showCsv}
        aria-label="Teks CSV hasil"
        readOnly
        value={csvFallback}
      />
    </section>
  );
}
