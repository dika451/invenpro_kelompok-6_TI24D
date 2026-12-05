import { useState } from 'react';
import { transaksiApi } from '../api/client';
import { KONDISI } from '../constants';
import { useToast } from '../context/ToastContext';
import { formatAngka } from '../utils/format';

const awal = { barangId: '', jenis: 'masuk', jumlah: '', keterangan: '', distributorId: '', kondisi: 'Baik' };

export default function TransaksiForm({ barang, distributor, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(awal);
  const [proses, setProses] = useState(false);
  const masuk = form.jenis === 'masuk';

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const jumlah = Number(form.jumlah);
    if (!form.barangId || !['masuk', 'keluar'].includes(form.jenis) || !Number.isInteger(jumlah) || jumlah < 1) {
      toast('Periksa kembali barang, jenis transaksi, dan jumlah.');
      return;
    }
    setProses(true);
    try {
      await transaksiApi.create({
        barang_id: form.barangId,
        jenis: form.jenis,
        jumlah,
        keterangan: form.keterangan.trim() || null,
        distributor_id: masuk ? (form.distributorId || null) : null,
        kondisi_barang: masuk ? (form.kondisi || 'Baik') : 'Baik'
      });
      setForm(awal);
      await onSaved();
      toast(masuk ? 'Stok masuk berhasil dicatat.' : 'Stok keluar berhasil dicatat.');
    } catch (error) {
      console.error('Transaksi stok gagal:', error);
      const pesan = error.message || 'Terjadi kesalahan saat memproses transaksi.';
      toast(pesan.includes('Stok tidak mencukupi') ? pesan : `Transaksi gagal: ${pesan}`);
    } finally {
      setProses(false);
    }
  }

  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-icon"><i className="fa-solid fa-arrow-right-arrow-left"></i></span>
          <div><h3>Catat Transaksi</h3><p>Isi pergerakan stok barang</p></div>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="transaksi-barang">Pilih Barang *</label>
          <select id="transaksi-barang" name="barangId" value={form.barangId} onChange={ubah} required>
            <option value="">Pilih barang</option>
            {barang.map((b) => (
              <option key={b.id} value={b.id}>{b.nama} — stok tersedia: {formatAngka(b.stok)}</option>
            ))}
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="transaksi-jenis">Jenis Transaksi *</label>
          <select id="transaksi-jenis" name="jenis" value={form.jenis} onChange={ubah} required>
            <option value="masuk">Stok Masuk</option>
            <option value="keluar">Stok Keluar</option>
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="transaksi-jumlah">Jumlah *</label>
          <input type="number" id="transaksi-jumlah" name="jumlah" min="1" step="1" placeholder="Masukkan jumlah"
            value={form.jumlah} onChange={ubah} required />
        </div>
        <div className="input-group">
          <label htmlFor="transaksi-keterangan">Keterangan</label>
          <input type="text" id="transaksi-keterangan" name="keterangan" maxLength="250" placeholder="Contoh: Pembelian barang"
            value={form.keterangan} onChange={ubah} />
        </div>
        <div className="input-group" id="transaksi-distributor-wrap" hidden={!masuk}>
          <label htmlFor="transaksi-distributor">Distributor Pengirim</label>
          <select id="transaksi-distributor" name="distributorId" value={form.distributorId} onChange={ubah}>
            <option value="">Pilih distributor (opsional)</option>
            {distributor.map((d) => <option key={d.id} value={d.id}>{d.nama}</option>)}
          </select>
        </div>
        <div className="input-group" id="transaksi-kondisi-wrap" hidden={!masuk}>
          <label htmlFor="transaksi-kondisi">Kondisi Barang Diterima</label>
          <select id="transaksi-kondisi" name="kondisi" value={form.kondisi} onChange={ubah}>
            {KONDISI.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={proses}>
          {proses
            ? <><i className="fa-solid fa-spinner fa-spin"></i> Memproses...</>
            : <><i className="fa-solid fa-check"></i> Simpan Transaksi</>}
        </button>
      </form>
      <div className="form-hint">
        <i className="fa-regular fa-lightbulb"></i>
        <span>Stok keluar tidak dapat melebihi jumlah stok yang tersedia.</span>
      </div>
    </section>
  );
}
