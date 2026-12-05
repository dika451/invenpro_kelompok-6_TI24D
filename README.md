# InvenPro — Sistem Informasi Inventaris

Aplikasi web full-stack untuk mengelola inventaris barang (UTS Proyek Web Full-Stack).

| Lapisan | Teknologi |
|---|---|
| Front-end | React 18 + Vite (folder `client/`) |
| Back-end | Node.js + Express + JWT (folder utama) |
| Database | MongoDB (Mongoose) — lokal atau Atlas |

## Fitur
- **CRUD Barang** (entitas utama): tambah, lihat, ubah, hapus, plus pencarian, filter kategori, dan unggah foto.
- Transaksi stok masuk/keluar, distributor, peminjaman & pengembalian.
- Laporan dengan filter tanggal, ekspor Excel dan PDF.
- Login dengan peran Admin dan Petugas, notifikasi stok menipis, activity log.
- Tampilan responsif (desktop dan mobile).

## Struktur proyek
```
server.js, models.js, seed.js     Back-end (Express + Mongoose)
client/
  src/
    api/          pemanggilan API (fetch)
    components/   komponen UI (BarangForm, BarangTable, Sidebar, Topbar, ...)
    pages/        halaman (Dashboard, Inventory, Transactions, Loans, Reports, ...)
    context/      AuthContext, ToastContext
    hooks/        useInventoryData, useClickOutside
    utils/        format angka/tanggal, ekspor Excel/PDF
```

## Prasyarat
- Node.js 18 atau lebih baru
- MongoDB lokal yang berjalan, atau akun MongoDB Atlas

## Cara install & menjalankan

### 1. Install dependency
```bash
npm install
npm install --prefix client
```

### 2. Atur environment
Salin `.env.example` menjadi `.env`, lalu isi `MONGODB_URI` dan `JWT_SECRET`.
```bash
cp .env.example .env
```
> Jangan upload `.env` ke GitHub (sudah diabaikan oleh `.gitignore`).

### 3. Buat akun admin pertama
```bash
npm run seed
```
Email dan password diambil dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `.env`.

### 4. Jalankan

**Mode produksi (satu server)**
```bash
npm run build     # build React ke client/dist
npm start         # buka http://localhost:3000
```

**Mode pengembangan (dua terminal)**
```bash
npm run dev           # terminal 1: back-end (port dari .env, default 3000)
npm run dev:client    # terminal 2: React di http://localhost:5173
```
Jika `PORT` di `.env` bukan 3000, jalankan front-end dengan
`VITE_BACKEND_URL=http://localhost:<PORT> npm run dev:client`.

## Endpoint API
`POST /api/auth/login`, `GET /api/auth/me`,
`GET|POST /api/barang`, `PUT|DELETE /api/barang/:id`, `POST /api/upload`,
`GET|POST /api/transaksi`,
`GET|POST|DELETE /api/distributors`,
`GET|POST /api/peminjaman`, `POST /api/peminjaman/:id/kembali`,
`GET|POST /api/users`, `PATCH /api/users/:id/role`, `GET /api/activity`

## Koleksi MongoDB
`users`, `barangs`, `transaksis`, `activitylogs`, `distributors`, `peminjamans`
