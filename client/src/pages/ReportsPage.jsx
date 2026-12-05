import { useMemo, useState } from 'react';
import ReportChart from '../components/ReportChart';
import StatCard from '../components/StatCard';
import TransaksiTable from '../components/TransaksiTable';
import { useToast } from '../context/ToastContext';
import { exportLaporanExcel, unduhLaporanPDF } from '../utils/exporters';
import { formatAngka, formatRupiah, tanggalLokalISO } from '../utils/format';

const jumlahTotal = (list, jenis) =>
  list.filter((t) => t.jenis === jenis).reduce((sum, t) => sum + (Number(t.jumlah) || 0), 0);

export default function ReportsPage({ barang, transaksi, distributor, peminjaman }) {
  const toast = useToast();
  const [mulai, setMulai] = useState('');
  const [sampai, setSampai] = useState('');
  const [filter, setFilter] = useState({ mulai: '', sampai: '' }); // filter yang sudah diterapkan

  const terfilter = useMemo(() => transaksi.filter((t) => {
    const tanggal = t.created_at ? tanggalLokalISO(new Date(t.created_at)) : '';
    return (!filter.mulai || tanggal >= filter.mulai) && (!filter.sampai || tanggal <= filter.sampai);
  }), [transaksi, filter]);

  const masuk = jumlahTotal(terfilter, 'masuk');
  const keluar = jumlahTotal(terfilter, 'keluar');
  const urutBarang = useMemo(
    () => [...barang].sort((a, b) => String(a.nama || '').localeCompare(String(b.nama || ''), 'id')),
    [barang]
  );
  const nilaiTotal = urutBarang.reduce((sum, b) => sum + (Number(b.stok) || 0) * (Number(b.harga) || 0), 0);

  function terapkan() {
    if (mulai && sampai && mulai > sampai) {
      toast('Tanggal awal tidak boleh melewati tanggal akhir.');
      return;
    }
    setFilter({ mulai, sampai });
  }

  function reset() {
    setMulai('');
    setSampai('');
    setFilter({ mulai: '', sampai: '' });
  }

  function exportExcel() {
    try {
      exportLaporanExcel(terfilter);
      toast('Laporan Excel berhasil dibuat.');
    } catch (error) {
      toast('Gagal membuat Excel: ' + error.message);
    }
  }

  function unduhPDF() {
    try {
      unduhLaporanPDF({ barang, peminjaman, distributor, transaksi });
      toast('Laporan PDF lengkap berhasil diunduh.');
    } catch (error) {
      console.error(error);
      toast('Gagal membuat PDF: ' + error.message);
    }
  }

  return (
    <section className="page-section report-section active-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">INVENTORY REPORTS</p>
          <h2>Laporan Inventaris</h2>
          <p className="muted">Ringkasan data barang dan pergerakan stok berdasarkan periode.</p>
        </div>
      </div>

      <section className="panel report-filter-panel">
        <div className="report-filter-heading">
          <div><h3>Filter Periode</h3><p>Pilih rentang tanggal transaksi yang ingin ditampilkan.</p></div>
          <button type="button" className="btn btn-light report-reset" onClick={reset}>Reset</button>
        </div>
        <div className="report-filter-fields">
          <div className="input-group"><label htmlFor="report-start">Dari Tanggal</label>
            <input type="date" id="report-start" value={mulai} onChange={(e) => setMulai(e.target.value)} /></div>
          <div className="input-group"><label htmlFor="report-end">Sampai Tanggal</label>
            <input type="date" id="report-end" value={sampai} onChange={(e) => setSampai(e.target.value)} /></div>
          <button type="button" className="btn btn-primary" onClick={terapkan}>
            <i className="fa-solid fa-filter"></i> Terapkan Filter
          </button>
        </div>
      </section>

      <div className="report-stats-grid">
        <StatCard icon="fa-boxes-stacked" warna="blue" caption="INVENTARIS" judul="Total Jenis Barang"
          nilai={formatAngka(barang.length)} catatan="Barang yang terdaftar saat ini" />
        <StatCard icon="fa-arrow-down" warna="green" caption="STOK MASUK" judul="Total Stok Masuk"
          nilai={formatAngka(masuk)} catatan="Dalam periode terpilih" />
        <StatCard icon="fa-arrow-up" warna="orange" caption="STOK KELUAR" judul="Total Stok Keluar"
          nilai={formatAngka(keluar)} catatan="Dalam periode terpilih" />
        <StatCard icon="fa-cubes" warna="blue" caption="NILAI STOK" judul="Estimasi Nilai Inventaris"
          nilai={formatRupiah(nilaiTotal)} catatan="Stok saat ini × harga per unit" />
      </div>

      <section className="panel report-chart-panel">
        <div className="table-heading report-panel-heading">
          <div><h3>Pergerakan Stok</h3><p className="muted">Perbandingan jumlah stok masuk dan keluar pada periode terpilih.</p></div>
        </div>
        <ReportChart masuk={masuk} keluar={keluar} />
      </section>

      <section className="panel report-table-panel">
        <div className="table-heading report-panel-heading">
          <div><h3>Detail Transaksi</h3><p className="muted">Seluruh transaksi sesuai filter tanggal.</p></div>
          <span className="data-count">{terfilter.length} transaksi</span>
        </div>
        <div className="report-actions">
          <button type="button" className="btn btn-light" onClick={exportExcel}>
            <i className="fa-solid fa-file-excel"></i> Export Excel (CSV)
          </button>
          <button type="button" className="btn btn-light" onClick={() => window.print()}>
            <i className="fa-solid fa-file-pdf"></i> Cetak / Simpan PDF
          </button>
          <button type="button" className="btn btn-primary" onClick={unduhPDF}>
            <i className="fa-solid fa-download"></i> Unduh Laporan PDF Lengkap
          </button>
        </div>
        <div className="table-wrap">
          <TransaksiTable data={terfilter} pesanKosong="Tidak ada transaksi pada periode ini." tampilkanKelas={false} />
        </div>
        <div className="table-footer">
          <span>Menampilkan {terfilter.length} transaksi</span>
          <span className="table-footer-note"><i className="fa-solid fa-database"></i> Data dari MongoDB</span>
        </div>
      </section>

      <section className="panel report-inventory-panel">
        <div className="table-heading report-panel-heading">
          <div><h3>Posisi Stok Saat Ini</h3><p className="muted">Daftar barang dan jumlah stok terkini.</p></div>
          <span className="data-count">{urutBarang.length} barang</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>No.</th><th>Kode</th><th>Nama Barang</th><th>Kategori</th><th>Stok</th><th>Harga/Unit</th><th>Nilai Stok</th></tr>
            </thead>
            <tbody>
              {urutBarang.length === 0 ? (
                <tr><td colSpan="7" className="empty-state">Belum ada data barang.</td></tr>
              ) : urutBarang.map((b, i) => {
                const stok = Number(b.stok) || 0;
                const harga = Number(b.harga) || 0;
                return (
                  <tr key={b.id}>
                    <td>{i + 1}</td>
                    <td>{b.kode_barang || '—'}</td>
                    <td className="item-name">{b.nama || ''}</td>
                    <td>{b.kategori || '—'}</td>
                    <td><strong>{formatAngka(stok)}</strong></td>
                    <td>{formatRupiah(harga)}</td>
                    <td>{formatRupiah(stok * harga)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
