export const KATEGORI = [
  { value: 'Elektronik', label: 'Elektronik', filter: 'Elektronik' },
  { value: 'ATK', label: 'Alat Tulis Kantor (ATK)', filter: 'ATK' },
  { value: 'Furnitur', label: 'Furnitur', filter: 'Furnitur' }
];

export const KONDISI = ['Baik', 'Perlu Perbaikan', 'Rusak'];

export const MAX_PHOTO_SIZE = 3 * 1024 * 1024;
export const FOTO_TIPE_VALID = ['image/jpeg', 'image/png', 'image/webp'];

// Daftar halaman: id, label menu, ikon, judul topbar, dan apakah khusus admin.
export const HALAMAN = [
  { id: 'overview', menu: 'Dashboard', icon: 'fa-grid-2', eyebrow: 'OVERVIEW', judul: 'Dashboard' },
  { id: 'inventory', menu: 'Data Barang', icon: 'fa-box', eyebrow: 'INVENTORY MANAGEMENT', judul: 'Data Barang' },
  { id: 'transactions', menu: 'Transaksi Stok', icon: 'fa-arrow-right-arrow-left', eyebrow: 'STOCK MANAGEMENT', judul: 'Transaksi Stok' },
  { id: 'loans', menu: 'Distributor & Peminjaman', icon: 'fa-handshake', eyebrow: 'ASSET DISTRIBUTION & LOAN', judul: 'Distributor & Peminjaman' },
  { id: 'reports', menu: 'Laporan Inventaris', icon: 'fa-chart-column', eyebrow: 'INVENTORY REPORTS', judul: 'Laporan Inventaris' },
  { id: 'activity', menu: 'Activity Login', icon: 'fa-clock-rotate-left', eyebrow: 'SYSTEM MONITORING', judul: 'Activity Log', adminOnly: true },
  { id: 'users', menu: 'Manajemen Pengguna', icon: 'fa-users', eyebrow: 'USER MANAGEMENT', judul: 'Manajemen Pengguna', adminOnly: true }
];
