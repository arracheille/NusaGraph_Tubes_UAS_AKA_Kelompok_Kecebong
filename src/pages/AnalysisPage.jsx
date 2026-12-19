import { ArrowRightIcon } from "../components/Icons.jsx";

export default function AnalysisPage({ onNavigate }) {
  return (
    <div className="wrap analisis-wrap">
      <div className="page-head">
        <div className="eyebrow">
          Tugas Besar Analisis Kompleksitas Algoritma · Ganjil 2026/2027
        </div>
        <h1>Analisis kompleksitas</h1>
        <p>
          Mengapa DFS iteratif dan rekursif pada graf destinasi wisata sama-sama
          berjalan dalam O(V + E), dan dari mana selisih waktunya berasal.
        </p>
      </div>

      {/* Dark Navy Hero Formula Banner */}
      <div className="formula-hero">
        <div className="formula-hero-label">Hasil utama</div>
        <div className="formula-hero-eq">
          C(G) = Σ<sub>u∈R</sub> (1 + deg(u)) = R + 2E<sub>R</sub> ≤ V + 2E ∈ O(V
          + E)
        </div>
      </div>

      {/* Two-column Analysis Grid */}
      <div className="analisis-grid">
        <section className="analisis-card">
          <h2>Studi kasus</h2>
          <p>
            Dari satu destinasi awal, destinasi mana saja yang dapat dicapai
            lewat rute antar destinasi? Graf dibentuk dari koordinat 437
            destinasi pada dataset Kaggle: tiap destinasi terhubung ke paling
            banyak k tetangga terdekat (bawaan 5) dalam radius tertentu (bawaan
            15 km). Kota yang berjauhan otomatis terpisah, jadi hasil DFS dari
            Jakarta tidak mencapai Bandung.
          </p>

          <h2>Ukuran input dan operasi dasar</h2>
          <p>
            Ukuran input adalah V (jumlah simpul) dan E (jumlah sisi). Operasi
            dasar adalah pemeriksaan{" "}
            <code className="inline-code">if mark[v] ≠ stamp</code> untuk setiap
            elemen daftar tetangga, ditambah satu kunjungan per simpul.
          </p>

          <h2>Penghitungan</h2>
          <p>
            Setiap simpul yang terjangkau (R simpul) dikunjungi tepat satu kali,
            dan daftar tetangganya dipindai sekali. Graf tak berarah menyimpan
            tiap sisi dua kali.
          </p>
          <div className="formula-box">
            C(G) = Σ<sub>u∈R</sub> (1 + deg(u)) = R + 2E<sub>R</sub> ≤ V + 2E ∈
            O(V + E)
          </div>
        </section>

        <section className="analisis-card">
          <h2>Kasus terbaik, rata-rata, terburuk</h2>
          <div className="case-list">
            <div className="case-item">
              <div className="case-row-head">
                <strong>Terbaik</strong>
                <span className="theta-pill">Θ(1)</span>
              </div>
              <p>
                Titik awal tanpa tetangga. C = 1 kunjungan, 0 pemeriksaan sisi,
                Θ(1).
              </p>
            </div>

            <div className="case-item">
              <div className="case-row-head">
                <strong>Rata-rata</strong>
                <span className="theta-pill">
                  Θ(R + E<sub>R</sub>)
                </span>
              </div>
              <p>
                Hanya komponen terhubung milik titik awal yang ditelusuri. C = R
                + 2E<sub>R</sub>, Θ(R + E<sub>R</sub>).
              </p>
            </div>

            <div className="case-item">
              <div className="case-row-head">
                <strong>Terburuk</strong>
                <span className="theta-pill">Θ(n)</span>
              </div>
              <p>
                Seluruh graf terhubung. Pada rantai, E = n−1 sehingga C = n +
                2(n−1) = 3n−2, Θ(n).
              </p>
            </div>
          </div>

          <h2>Relasi rekurensi versi rekursif</h2>
          <p>
            Pada graf rantai, tiap pemanggilan membuat satu pemanggilan baru
            dengan biaya tetap c:
          </p>
          <div className="formula-box">
            T(n) = T(n−1) + c, T(1) = c
            <br />
            T(n) = T(n−2) + 2c = … = T(1) + (n−1)c ∈ O(n)
          </div>
          <p>
            Penyelesaian dengan substitusi berulang, sama seperti contoh fac(n)
            di materi. Kedalaman rekursi juga n.
          </p>

          <h2>Memori</h2>
          <p>
            Iteratif memakai tumpukan eksplisit berukuran O(V) di heap. Rekursif
            memakai call stack berkedalaman sampai O(V), yang terbatas oleh
            mesin JavaScript. Pada rantai besar, rekursif gagal dengan stack
            overflow, sedangkan iteratif tetap selesai.
          </p>
        </section>
      </div>

      {/* Pseudocode Cards */}
      <div className="analisis-grid">
        <section className="analisis-card">
          <h2>Pseudocode iteratif</h2>
          <pre className="code-block">{`function DFS-Iter(G, s)
  mark[s] ← true; push(S, (s, first(s)))
  while S tidak kosong do
    (u, p) ← top(S)
    if p ≤ last(u) then
      top(S).p ← p + 1
      v ← adj[p]
      if not mark[v] then
        mark[v] ← true
        push(S, (v, first(v)))
    else pop(S)`}</pre>
        </section>

        <section className="analisis-card">
          <h2>Pseudocode rekursif</h2>
          <pre className="code-block">{`function DFS-Rec(G, u)
  mark[u] ← true
  for p ← first(u) to last(u) do
    v ← adj[p]
    if not mark[v] then
      DFS-Rec(G, v)

DFS-Rec(G, s)`}</pre>
        </section>
      </div>

      {/* Bottom Lime Callout Banner */}
      <div className="lime-banner">
        <div>
          <h3 className="lime-banner-title">Cara membaca grafik</h3>
          <p className="lime-banner-sub">
            Kedua versi bertumbuh linear terhadap V + E, jadi selisihnya
            konstan: rekursif memikul biaya pemanggilan fungsi, iteratif memikul
            biaya mengelola tumpukan sendiri. Jumlah operasi kedua versi selalu
            sama, sehingga perbedaan waktu murni berasal dari overhead
            implementasi.
          </p>
        </div>
        <button
          type="button"
          className="pill-navy"
          onClick={() => onNavigate("/testing")}
        >
          <span>Uji di halaman Testing</span>
          <ArrowRightIcon size={15} />
        </button>
      </div>
    </div>
  );
}
