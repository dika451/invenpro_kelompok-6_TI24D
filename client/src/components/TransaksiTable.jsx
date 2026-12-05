import { detailTransaksi, formatAngka, formatTanggalLengkap } from '../utils/format';

// Tabel transaksi stok; dipakai di halaman Transaksi dan Laporan.
export default function TransaksiTable({ data, pesanKosong = 'Belum ada transaksi.', tampilkanKelas = true }) {
  return (
    <table>
      <thead>
        <tr><th>No.</th><th>Tanggal</th><th>Barang</th><th>Jenis</th><th>Jumlah</th><th>Keterangan / Detail</th></tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
          <tr><td colSpan="6" className="empty-state">{pesanKosong}</td></tr>
        ) : data.map((item, index) => {
          const masuk = item.jenis === 'masuk';
          return (
            <tr key={item.id}>
              <td>{index + 1}</td>
              <td>{formatTanggalLengkap(item.created_at)}</td>
              <td className="item-name">{item.nama_barang || 'Barang dihapus'}</td>
              <td>
                <span className={`transaction-badge ${masuk ? 'transaction-in' : 'transaction-out'}`}>
                  {masuk ? 'Stok Masuk' : 'Stok Keluar'}
                </span>
              </td>
              <td>
                <strong className={tampilkanKelas ? (masuk ? 'quantity-in' : 'quantity-out') : undefined}>
                  {masuk ? '+' : '−'}{formatAngka(item.jumlah)}
                </strong>
              </td>
              <td>{detailTransaksi(item)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
