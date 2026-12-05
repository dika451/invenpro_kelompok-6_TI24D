import { useState } from 'react';
import { peminjamanApi } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatAngka } from '../utils/format';

const awal = {
  barang_id: '', jumlah: '', nama_peminjam: '', identitas_peminjam: '', unit_peminjam: '',
  lokasi_peminjaman: '', tanggal_pinjam: '', tanggal_jatuh_tempo: ''
};

export default function PeminjamanForm({ barang, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(awal);
  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await peminjamanApi.create({
        barang_id: form.barang_id,
        jumlah: Number(form.jumlah),
        nama_peminjam: form.nama_peminjam.trim(),
        identitas_peminjam: form.identitas_peminjam.trim(),
        unit_peminjam: form.unit_peminjam.trim(),
        lokasi_peminjaman: form.lokasi_peminjaman.trim(),
        tanggal_pinjam: form.tanggal_pinjam || null,
        tanggal_jatuh_tempo: form.tanggal_jatuh_tempo || null
      });
      setForm(awal);
      await onSaved();
      toast('Peminjaman berhasil dicatat dan stok tersedia diperbarui.');
    } catch (error) {
      toast('Peminjaman gagal: ' + error.message);
    }
  }

  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-icon"><i className="fa-solid fa-handshake"></i></span>
          <div><h3>Catat Peminjaman</h3><p>Stok tersedia berkurang otomatis</p></div>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="input-group"><label htmlFor="pinjam-barang">Pilih Barang *</label>
          <select id="pinjam-barang" name="barang_id" value={form.barang_id} onChange={ubah} required>
            <option value="">Pilih barang</option>
            {barang.map((b) => (
              <option key={b.id} value={b.id} disabled={Number(b.stok) < 1 || b.kondisi === 'Rusak'}>
                {b.nama} — tersedia: {formatAngka(b.stok)}
              </option>
            ))}
          </select></div>
        <div className="input-group"><label htmlFor="pinjam-jumlah">Jumlah Dipinjam *</label>
          <input id="pinjam-jumlah" name="jumlah" type="number" min="1" step="1" required placeholder="Jumlah unit" value={form.jumlah} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="pinjam-nama">Nama Peminjam *</label>
          <input id="pinjam-nama" name="nama_peminjam" required maxLength="120" placeholder="Nama orang / penanggung jawab" value={form.nama_peminjam} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="pinjam-identitas">NIM / ID / Kontak</label>
          <input id="pinjam-identitas" name="identitas_peminjam" maxLength="80" placeholder="Identitas peminjam" value={form.identitas_peminjam} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="pinjam-unit">Fakultas / Unit</label>
          <input id="pinjam-unit" name="unit_peminjam" maxLength="120" placeholder="Unit peminjam" value={form.unit_peminjam} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="pinjam-lokasi">Posisi / Lokasi Barang *</label>
          <input id="pinjam-lokasi" name="lokasi_peminjaman" required maxLength="160" placeholder="Contoh: Lab Komputer 2" value={form.lokasi_peminjaman} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="pinjam-tanggal">Tanggal Pinjam</label>
          <input id="pinjam-tanggal" name="tanggal_pinjam" type="date" value={form.tanggal_pinjam} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="pinjam-tempo">Batas Pengembalian</label>
          <input id="pinjam-tempo" name="tanggal_jatuh_tempo" type="date" value={form.tanggal_jatuh_tempo} onChange={ubah} /></div>
        <button className="btn btn-primary" type="submit"><i className="fa-solid fa-check"></i> Simpan Peminjaman</button>
      </form>
    </section>
  );
}
