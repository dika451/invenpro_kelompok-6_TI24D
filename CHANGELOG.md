# Changelog InvenPro

## 2.1.0
- Menambahkan master data distributor dan pemilihan distributor pada transaksi stok masuk.
- Menyimpan kondisi barang pada catatan transaksi stok.
- Menambahkan pencatatan peminjaman, identitas peminjam, unit, lokasi barang, tanggal pinjam, dan jatuh tempo.
- Menambahkan pengembalian parsial/penuh beserta kondisi, catatan, waktu, dan petugas penerima.
- Stok tersedia berkurang saat barang dipinjam dan bertambah kembali untuk unit yang dikembalikan dalam kondisi Baik.
- Menambahkan laporan PDF lengkap untuk stok, peminjaman, riwayat pengembalian, distributor, dan transaksi.
- Mempertahankan koleksi dan fitur InvenPro versi sebelumnya.

## 3.0.0
- Front-end ditulis ulang dengan React + Vite (folder `client/`), dibagi menjadi komponen, halaman, context, dan hook.
- Server Express kini menyajikan hasil build `client/dist`.
- Folder `public/` lama (HTML/JS biasa) dihapus.
