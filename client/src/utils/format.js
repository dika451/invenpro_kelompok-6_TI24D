export const formatAngka = (angka) => Number(angka || 0).toLocaleString('id-ID');

export const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
  }).format(Number(angka) || 0);

export const formatTanggalPendek = (value) =>
  value ? new Date(value).toLocaleDateString('id-ID') : '—';

export const formatTanggalLengkap = (value) =>
  value ? new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export function tanggalLokalISO(date = new Date()) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function buatKodeBarang() {
  const tanggal = new Date();
  const bagianTanggal = [
    tanggal.getFullYear().toString().slice(-2),
    String(tanggal.getMonth() + 1).padStart(2, '0'),
    String(tanggal.getDate()).padStart(2, '0')
  ].join('');
  const acak = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV-${bagianTanggal}-${acak}`;
}

// Teks keterangan transaksi (dipakai di tabel riwayat dan laporan)
export function detailTransaksi(item) {
  return [
    item.keterangan,
    item.distributor_nama ? `Distributor: ${item.distributor_nama}` : '',
    item.jenis === 'masuk' ? `Kondisi: ${item.kondisi_barang || 'Baik'}` : ''
  ].filter(Boolean).join(' | ') || '—';
}
