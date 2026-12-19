export default function Toast({ message, bad, show }) {
  const cls = show ? (bad ? "bad show" : "show") : "";
  return (
    <div id="toast" role="status" aria-live="polite" className={cls}>
      {message}
    </div>
  );
}
