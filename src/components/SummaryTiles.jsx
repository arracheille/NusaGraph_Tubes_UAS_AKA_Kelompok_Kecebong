import { fmtInt, fmtMs } from "../utils/format.js";

export default function SummaryTiles({ row, reps }) {
  if (!row) return <div className="tiles" id="tiles" />;

  const it = row.it ? (row.it.overflow ? "gagal" : fmtMs(row.it.ms)) : "—";
  const rc = row.rec ? (row.rec.overflow ? "overflow" : fmtMs(row.rec.ms)) : "—";

  const items = [
    {
      label: "Terjangkau",
      value: `${fmtInt(row.reach)} / ${fmtInt(row.n)}`,
      sub: "destinasi dari titik awal",
    },
    {
      label: "Sisi dalam graf",
      value: fmtInt(row.E),
      sub: "rute antar destinasi",
    },
    {
      label: "Operasi dasar",
      value: row.ops == null ? "—" : fmtInt(row.ops),
      sub: "kunjungan + cek sisi",
    },
    {
      label: "Iteratif",
      value: it,
      sub: `median ${reps} pengukuran`,
    },
    {
      label: "Rekursif",
      value: rc,
      sub:
        row.rec && row.rec.overflow
          ? `kedalaman ${fmtInt(row.depth)}`
          : `kedalaman maks ${fmtInt(row.depth)}`,
    },
  ];

  return (
    <div className="tiles" id="tiles">
      {items.map((item) => (
        <div className="tile" key={item.label}>
          <span className="tl">{item.label}</span>
          <b>{item.value}</b>
          <span className="ts">{item.sub}</span>
        </div>
      ))}
    </div>
  );
}
