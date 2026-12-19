import { LogoMark } from "./Icons.jsx";

export default function SiteFooter({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <button
              type="button"
              className="brand brand-light"
              onClick={() => onNavigate("/")}
            >
              <span className="brand-icon">
                <LogoMark light />
              </span>
              <span>NusaGraph</span>
            </button>
            <p className="footer-desc">
              Platform analisis graf geografis untuk mengukur kompleksitas waktu
              O(V + E) pada jaringan destinasi wisata di 5 kota besar Indonesia.
            </p>
          </div>

          <div className="footer-nav-col">
            <div className="footer-nav-title">Jelajahi</div>
            <div className="footer-nav-list">
              <button
                type="button"
                className="footer-link"
                onClick={() => onNavigate("/")}
              >
                Beranda
              </button>
              <button
                type="button"
                className="footer-link"
                onClick={() => onNavigate("/testing")}
              >
                Testing
              </button>
              <button
                type="button"
                className="footer-link"
                onClick={() => onNavigate("/analisis")}
              >
                Analisis Kompleksitas
              </button>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          Tugas Besar Analisis Kompleksitas Algoritma · Ganjil 2026/2027 ·
          Teknik Informatika
        </div>
      </div>
    </footer>
  );
}
