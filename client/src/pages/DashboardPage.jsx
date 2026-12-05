import StatCard from '../components/StatCard';
import { formatAngka } from '../utils/format';

export default function DashboardPage({ barang }) {
  const totalStok = barang.reduce((total, b) => total + (Number(b.stok) || 0), 0);
  const stokMenipis = barang.filter((b) => Number(b.stok) < 5).length;

  return (
    <section className="page-section active-page">
      <div className="welcome-row">
        <div>
          <h2>Ringkasan inventaris</h2>
          <p className="muted">Pantau kondisi persediaan barang dalam satu tempat.</p>
        </div>
        <span className="live-status"><span></span> Terhubung ke sistem</span>
      </div>
      <div className="stats-grid">
        <StatCard icon="fa-boxes-stacked" warna="blue" caption="ITEM" judul="Total Jenis Barang"
          nilai={formatAngka(barang.length)} catatan="Jumlah jenis inventaris tercatat" />
        <StatCard icon="fa-cubes" warna="green" caption="UNIT" judul="Total Stok"
          nilai={formatAngka(totalStok)} catatan="Akumulasi seluruh unit barang" />
        <StatCard icon="fa-triangle-exclamation" warna="orange" caption="PERLU CEK" judul="Stok Menipis"
          nilai={formatAngka(stokMenipis)} catatan="Barang dengan stok kurang dari 5" />
      </div>
    </section>
  );
}
