# NusaGraph — DFS Rute Destinasi Wisata (React)

Aplikasi web berbasis **React + Vite** untuk membandingkan algoritma **Depth-First Search (DFS) iteratif dan rekursif** pada graf rute destinasi wisata Indonesia (Tugas Besar Analisis Kompleksitas Algoritma · Ganjil 2026/2027).

## Halaman

1. **Beranda (`/`)**: Hero NusaGraph dengan visual jaringan 5 kota, ringkasan statistik, bagian *Cara Kerja*, *Cakupan Data* (5 kartu kota dengan pratinjau graf `k`-NN asli dari dataset + CTA ke Testing), dan perbandingan singkat *DFS iteratif vs rekursif*.
2. **Testing (`/testing`)**: Panel pengaturan lengkap, peta jangkauan interaktif (Canvas), 5 kartu ringkasan, urutan kunjungan, tabel perbandingan running time + salin CSV, grafik Chart.js (waktu/operasi dasar, skala log, acuan teoretis), dan banner tautan ke halaman Analisis.
3. **Analisis Kompleksitas (`/analisis`)**: Rumus utama `C(G)`, studi kasus, penghitungan operasi, kasus terbaik/rata-rata/terburuk dengan badge `Θ`, relasi rekurensi, analisis memori, pseudocode iteratif & rekursif, dan panduan membaca grafik.