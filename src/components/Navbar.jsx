import { LogoMark } from "./Icons.jsx";

const NAV_ITEMS = [
  { path: "/", label: "Beranda" },
  { path: "/testing", label: "Testing" },
  { path: "/analisis", label: "Analisis Kompleksitas" },
];

export default function Navbar({ route, onNavigate }) {
  return (
    <header className="navbar">
      <div className="nav-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate("/")}
          aria-label="NusaGraph Beranda"
        >
          <span className="brand-icon">
            <LogoMark />
          </span>
          <span>NusaGraph</span>
        </button>

        <nav className="nav-links" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.path}
              type="button"
              className={route === item.path ? "nav-link active" : "nav-link"}
              aria-current={route === item.path ? "page" : undefined}
              onClick={() => onNavigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
