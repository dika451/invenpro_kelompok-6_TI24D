// Ekspor laporan ke Excel (xlsx-js-style) dan PDF (jsPDF + autotable).
import * as XLSX from 'xlsx-js-style';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatRupiah, formatTanggalLengkap, formatTanggalPendek, tanggalLokalISO } from './format';

export function exportLaporanExcel(transaksi) {
  const data = transaksi.map((item, index) => [
    index + 1,
    formatTanggalLengkap(item.created_at),
    item.nama_barang || 'Barang dihapus',
    item.jenis === 'masuk' ? 'Stok Masuk' : 'Stok Keluar',
    Number(item.jumlah) || 0,
    item.keterangan || ''
  ]);

  const rows = [
    ['LAPORAN INVENTARIS INVENPRO'],
    ['Tanggal Ekspor', formatTanggalLengkap(new Date().toISOString())],
    [],
    ['No', 'Tanggal', 'Nama Barang', 'Jenis Transaksi', 'Jumlah', 'Keterangan'],
    ...data
  ];

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
  ws['!cols'] = [{ wch: 8 }, { wch: 18 }, { wch: 28 }, { wch: 20 }, { wch: 12 }, { wch: 35 }];
  ws['!rows'] = [{ hpt: 30 }, { hpt: 22 }, { hpt: 10 }, { hpt: 28 }];

  const sisi = { style: 'thin', color: { rgb: 'D1D5DB' } };
  const border = { top: sisi, bottom: sisi, left: sisi, right: sisi };

  ws.A1.s = {
    font: { bold: true, sz: 16, color: { rgb: 'FFFFFF' } },
    fill: { fgColor: { rgb: '1E3A8A' } },
    alignment: { horizontal: 'center', vertical: 'center' }
  };
  ['A2', 'B2'].forEach((cell) => {
    if (ws[cell]) {
      ws[cell].s = { font: { bold: cell === 'A2', color: { rgb: '374151' } }, alignment: { vertical: 'center' } };
    }
  });
  for (let c = 0; c < 6; c++) {
    ws[XLSX.utils.encode_cell({ r: 3, c })].s = {
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '2563EB' } },
      alignment: { horizontal: 'center', vertical: 'center' },
      border
    };
  }
  for (let r = 4; r < rows.length; r++) {
    for (let c = 0; c < 6; c++) {
      ws[XLSX.utils.encode_cell({ r, c })].s = {
        font: { color: { rgb: '374151' } },
        fill: { fgColor: { rgb: r % 2 === 0 ? 'EFF6FF' : 'FFFFFF' } },
        alignment: { vertical: 'center', horizontal: c === 0 || c === 4 ? 'center' : 'left', wrapText: true },
        border
      };
    }
  }
  if (rows.length > 4) ws['!autofilter'] = { ref: `A4:F${rows.length}` };

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan Inventaris');
  XLSX.writeFile(wb, `Laporan-InvenPro-${tanggalLokalISO()}.xlsx`);
}

export function unduhLaporanPDF({ barang, peminjaman, distributor, transaksi }) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const tabel = (opts) =>
    autoTable(doc, { theme: 'grid', styles: { fontSize: 8, cellPadding: 2 }, headStyles: { fillColor: [31, 78, 121] }, ...opts });

  doc.setFontSize(18);
  doc.text('LAPORAN INVENTARIS INVENPRO', 14, 16);
  doc.setFontSize(9);
  doc.text(`Universitas Muhammadiyah Cirebon | Dicetak: ${new Date().toLocaleString('id-ID')}`, 14, 23);
  doc.text(`Total jenis barang: ${barang.length} | Total stok tersedia: ${barang.reduce((n, b) => n + Number(b.stok || 0), 0)}`, 14, 29);
  tabel({
    startY: 34,
    head: [['No', 'Kode', 'Nama Barang', 'Kategori', 'Stok Tersedia', 'Kondisi', 'Lokasi', 'Harga/Unit']],
    body: barang.map((b, i) => [i + 1, b.kode_barang || '-', b.nama || '-', b.kategori || '-', b.stok || 0, b.kondisi || '-', b.lokasi || '-', formatRupiah(b.harga || 0)])
  });

  doc.addPage();
  doc.setFontSize(15);
  doc.text('DAFTAR PEMINJAMAN & POSISI BARANG', 14, 16);
  tabel({
    startY: 22,
    head: [['No', 'Barang', 'Peminjam', 'Identitas', 'Unit', 'Lokasi', 'Jumlah', 'Kembali', 'Status', 'Jatuh Tempo']],
    body: peminjaman.map((l, i) => [i + 1, l.nama_barang, l.nama_peminjam, l.identitas_peminjam || '-', l.unit_peminjam || '-', l.lokasi_peminjaman, l.jumlah, l.jumlah_kembali || 0, l.status, formatTanggalPendek(l.tanggal_jatuh_tempo)])
  });

  doc.addPage();
  doc.setFontSize(15);
  doc.text('RIWAYAT PENGEMBALIAN BARANG', 14, 16);
  const riwayatKembali = peminjaman.flatMap((l) =>
    (l.riwayat_pengembalian || []).map((r) => [
      l.nama_barang || '-', l.nama_peminjam || '-', r.jumlah || 0,
      r.kondisi || '-', formatTanggalPendek(r.tanggal_kembali),
      r.nama_petugas || '-', r.catatan || '-'
    ])
  );
  tabel({
    startY: 22,
    head: [['Barang', 'Peminjam', 'Jumlah Kembali', 'Kondisi', 'Tanggal', 'Petugas', 'Catatan']],
    body: riwayatKembali
  });

  doc.addPage();
  doc.setFontSize(15);
  doc.text('DISTRIBUTOR & RIWAYAT TRANSAKSI STOK', 14, 16);
  tabel({
    startY: 22,
    head: [['No', 'Distributor', 'Kontak', 'Email', 'Alamat']],
    body: distributor.map((d, i) => [i + 1, d.nama, d.kontak || '-', d.email || '-', d.alamat || '-'])
  });
  const y = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 30;
  tabel({
    startY: y,
    head: [['No', 'Tanggal', 'Barang', 'Jenis', 'Jumlah', 'Kondisi', 'Distributor', 'Keterangan']],
    body: transaksi.slice(0, 1000).map((t, i) => [i + 1, formatTanggalPendek(t.created_at), t.nama_barang || '-', t.jenis === 'masuk' ? 'Stok Masuk' : 'Stok Keluar', t.jumlah, t.kondisi_barang || '-', t.distributor_nama || '-', t.keterangan || '-'])
  });

  doc.save(`Laporan-Lengkap-InvenPro-${tanggalLokalISO()}.pdf`);
}
