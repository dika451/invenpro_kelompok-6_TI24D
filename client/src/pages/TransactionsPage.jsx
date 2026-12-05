import TransaksiForm from '../components/TransaksiForm';
import TransaksiTable from '../components/TransaksiTable';

const BATAS_RIWAYAT = 100;

export default function TransactionsPage({ barang, transaksi, distributor, muatUlang }) {
  const terbaru = transaksi.slice(0, BATAS_RIWAYAT); // API sudah mengurutkan terbaru lebih dulu

  return (
    <section className="page-section transaction-section active-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">STOCK MOVEMENT</p>
          <h2>Transaksi Stok</h2>
          <p className="muted">Catat barang masuk dan keluar. Stok akan diperbarui otomatis.</p>
        </div>
      </div>
      <div className="transaction-grid">
        <TransaksiForm barang={barang} distributor={distributor} onSaved={muatUlang} />
        <section className="panel table-panel">
          <div className="table-heading">
            <div><h3>Riwayat Transaksi</h3><p className="muted">Catatan stok masuk dan keluar terbaru</p></div>
            <span className="data-count">{terbaru.length} transaksi</span>
          </div>
          <div className="table-wrap transaction-table-wrap">
            <TransaksiTable data={terbaru} />
          </div>
          <div className="table-footer">
            <span>Menampilkan {terbaru.length} transaksi terbaru</span>
            <span className="table-footer-note"><i className="fa-solid fa-clock-rotate-left"></i> Maksimal 100 transaksi terbaru</span>
          </div>
        </section>
      </div>
    </section>
  );
}
