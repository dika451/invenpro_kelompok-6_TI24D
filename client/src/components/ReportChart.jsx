import { formatAngka } from '../utils/format';

// Grafik batang sederhana: stok masuk vs stok keluar.
export default function ReportChart({ masuk, keluar }) {
  const max = Math.max(masuk, keluar, 1);
  const tinggi = (nilai) => Math.max(8, Math.round((nilai / max) * 180));

  return (
    <>
      <div className="report-chart" aria-live="polite">
        {masuk === 0 && keluar === 0 ? (
          <div className="report-chart-empty">Belum ada transaksi pada periode ini.</div>
        ) : (
          <>
            <div className="chart-column">
              <div className="chart-value">{formatAngka(masuk)}</div>
              <div className="chart-bar chart-bar-in" style={{ height: tinggi(masuk) }}></div>
              <strong>Stok Masuk</strong>
            </div>
            <div className="chart-column">
              <div className="chart-value">{formatAngka(keluar)}</div>
              <div className="chart-bar chart-bar-out" style={{ height: tinggi(keluar) }}></div>
              <strong>Stok Keluar</strong>
            </div>
          </>
        )}
      </div>
      <div className="report-chart-legend">
        <span><i className="legend-dot legend-in"></i> Stok Masuk</span>
        <span><i className="legend-dot legend-out"></i> Stok Keluar</span>
      </div>
    </>
  );
}
