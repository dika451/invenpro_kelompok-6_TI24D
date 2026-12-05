import { formatAngka, formatTanggalPendek } from '../utils/format';

const catatKecil = { display: 'block', color: '#667085' };

export default function PeminjamanTable({ data, onKembali }) {
  return (
    <section className="panel table-panel" style={{ marginTop: 22 }}>
      <div className="table-heading">
        <div>
          <h3>Pelacakan Peminjaman</h3>
          <p className="muted">Lihat siapa yang meminjam, posisi barang, dan status pengembalian.</p>
        </div>
        <span className="data-count">{data.length} peminjaman</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No.</th><th>Barang</th><th>Peminjam</th><th>Unit</th><th>Lokasi Barang</th>
              <th>Jumlah</th><th>Pinjam / Jatuh Tempo</th><th>Status</th><th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan="9" className="empty-state">Belum ada peminjaman.</td></tr>
            ) : data.map((loan, i) => {
              const sisa = Number(loan.jumlah) - Number(loan.jumlah_kembali || 0);
              return (
                <tr key={loan.id}>
                  <td>{i + 1}</td>
                  <td className="item-name">{loan.nama_barang || 'Barang'}</td>
                  <td>{loan.nama_peminjam || '—'}<small style={catatKecil}>{loan.identitas_peminjam || ''}</small></td>
                  <td>{loan.unit_peminjam || '—'}</td>
                  <td>{loan.lokasi_peminjaman || '—'}</td>
                  <td>{formatAngka(loan.jumlah_kembali || 0)} / {formatAngka(loan.jumlah)}</td>
                  <td>
                    {formatTanggalPendek(loan.tanggal_pinjam)}
                    <small style={catatKecil}>Tempo: {formatTanggalPendek(loan.tanggal_jatuh_tempo)}</small>
                  </td>
                  <td>
                    <span className={`transaction-badge ${loan.status === 'Selesai' ? 'transaction-in' : 'transaction-out'}`}>
                      {loan.status}
                    </span>
                  </td>
                  <td>
                    {sisa > 0
                      ? <button className="btn btn-primary" type="button" onClick={() => onKembali(loan, sisa)}>Terima Kembali ({sisa})</button>
                      : 'Selesai'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
