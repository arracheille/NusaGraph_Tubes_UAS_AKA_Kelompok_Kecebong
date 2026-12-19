import { fmtInt } from "../utils/format.js";

const ORDER_LIMIT = 60;

export default function VisitOrder({ graph, order }) {
  const title = graph
    ? `Urutan kunjungan dari ${graph.name[graph.start]} (${fmtInt(order.length)} destinasi)`
    : "Urutan kunjungan";

  return (
    <section className="card sec" aria-label="Urutan kunjungan">
      <h2 id="order-title">{title}</h2>
      <ol className="order" id="order-list">
        {graph &&
          order.slice(0, ORDER_LIMIT).map((nodeIdx, pos) => (
            <li key={`${nodeIdx}-${pos}`}>
              {graph.name[nodeIdx]} <small>{graph.city[nodeIdx]}</small>
            </li>
          ))}
        {graph && order.length > ORDER_LIMIT && (
          <li className="more">
            … dan {fmtInt(order.length - ORDER_LIMIT)} lainnya
          </li>
        )}
      </ol>
    </section>
  );
}
