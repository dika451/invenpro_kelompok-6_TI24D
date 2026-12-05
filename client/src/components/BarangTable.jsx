import { useMemo, useState } from 'react';
import { KATEGORI } from '../constants';
import { formatAngka, formatRupiah } from '../utils/format';

const kelasKategori = (k) => (k === 'Elektronik' ? 'badge-elektronik' : k === 'ATK' ? 'badge-atk' : 'badge-furnitur');
const kelasKondisi = (k) => (k === 'Baik' ? 'condition-good' : k === 'Rusak' ? 'condition-bad' : 'condition-repair');

// Tabel daftar barang dengan pencarian dan filter kategori.
export default function BarangTable({ barang, isAdmin, onEdit, onDelete }) {
  const [kata, setKata] = useState('');
  const [kategori, setKategori] = useState('Semua');

  const terfilter = useMemo(() => {
    const keyword = kata.trim().toLocaleLowerCase('id');
    return barang.filter((b) => {
      const cocokCari = [b.nama, b.kode_barang, b.lokasi]
        .some((nilai) => String(nilai || '').toLocaleLowerCase('id').includes(keyword));
      return cocokCari && (kategori === 'Semua' || b.kategori === kategori);
    });
  }, [barang, kata, kategori]);

  return (
    <section className="panel table-panel">
      <div className="table-heading">
        <div><h3>Daftar Barang</h3><p className="muted">Data inventaris yang tersimpan</p></div>
        <span className="data-count">{terfilter.length} data</span>
      </div>

      <div className="table-tools">
        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input type="search" placeholder="Cari nama, kode, atau lokasi..." aria-label="Cari barang"
            value={kata} onChange={(e) => setKata(e.target.value)} />
        </div>
        <select className="filter-select" aria-label="Filter kategori" value={kategori} onChange={(e) => setKategori(e.target.value)}>
          <option value="Semua">Semua kategori</option>
          {KATEGORI.map((k) => <option key={k.value} value={k.value}>{k.filter}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No.</th><th>Kode</th><th>Foto</th><th>Nama Barang</th><th>Kategori</th><th>Stok</th>
              <th>Harga/Unit</th><th>Lokasi</th><th>Kondisi</th><th>Status Stok</th><th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {terfilter.length === 0 ? (
              <tr>
                <td colSpan="11" className="empty-state">
                  <i className="fa-regular fa-folder-open"></i><br />Belum ada barang yang sesuai.
                </td>
              </tr>
            ) : terfilter.map((b, index) => {
              const stok = Number(b.stok) || 0;
              return (
                <tr key={b.id}>
                  <td>{index + 1}</td>
                  <td><span className="item-code">{b.kode_barang || '—'}</span></td>
                  <td>
                    {b.foto_url
                      ? <img className="item-photo" src={b.foto_url} alt={`Foto ${b.nama}`} loading="lazy" />
                      : <span className="photo-placeholder"><i className="fa-regular fa-image"></i></span>}
                  </td>
                  <td className="item-name">{b.nama}</td>
                  <td><span className={`category-badge ${kelasKategori(b.kategori)}`}>{b.kategori}</span></td>
                  <td><strong>{formatAngka(stok)}</strong></td>
                  <td>{formatRupiah(b.harga)}</td>
                  <td>{b.lokasi || '—'}</td>
                  <td><span className={`condition-badge ${kelasKondisi(b.kondisi)}`}>{b.kondisi || 'Baik'}</span></td>
                  <td>
                    <span className={`stock-status ${stok < 5 ? 'stock-low' : 'stock-ok'}`}>
                      {stok < 5 ? 'Stok menipis' : 'Tersedia'}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      <button className="aksi-btn btn-edit" type="button" aria-label={`Edit ${b.nama}`} onClick={() => onEdit(b)}>
                        <i className="fa-solid fa-pen"></i>
                      </button>
                      {isAdmin && (
                        <button className="aksi-btn btn-hapus" type="button" aria-label={`Hapus ${b.nama}`} onClick={() => onDelete(b)}>
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>Menampilkan {terfilter.length} dari {barang.length} barang</span>
        <span className="table-footer-note"><i className="fa-solid fa-shield-halved"></i> Data tersimpan di MongoDB</span>
      </div>
    </section>
  );
}
