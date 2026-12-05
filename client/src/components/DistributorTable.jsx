export default function DistributorTable({ data, onHapus }) {
  return (
    <section className="panel table-panel" style={{ marginTop: 22 }}>
      <div className="table-heading">
        <div><h3>Daftar Distributor</h3><p className="muted">Pemasok yang tercatat dalam sistem</p></div>
        <span className="data-count">{data.length} distributor</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>No.</th><th>Nama Distributor</th><th>Kontak</th><th>Email</th><th>Alamat</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan="6" className="empty-state">Belum ada distributor.</td></tr>
            ) : data.map((d, i) => (
              <tr key={d.id}>
                <td>{i + 1}</td>
                <td className="item-name">{d.nama}</td>
                <td>{d.kontak || '—'}</td>
                <td>{d.email || '—'}</td>
                <td>{d.alamat || '—'}</td>
                <td><button className="btn btn-light" type="button" onClick={() => onHapus(d)}>Hapus</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
