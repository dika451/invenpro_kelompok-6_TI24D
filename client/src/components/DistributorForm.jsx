import { useState } from 'react';
import { distributorApi } from '../api/client';
import { useToast } from '../context/ToastContext';

const awal = { nama: '', kontak: '', email: '', alamat: '', catatan: '' };

export default function DistributorForm({ onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(awal);
  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await distributorApi.create({
        nama: form.nama.trim(), kontak: form.kontak.trim(), email: form.email.trim(),
        alamat: form.alamat.trim(), catatan: form.catatan.trim()
      });
      setForm(awal);
      await onSaved();
      toast('Distributor berhasil ditambahkan.');
    } catch (error) {
      toast('Gagal menyimpan distributor: ' + error.message);
    }
  }

  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-icon"><i className="fa-solid fa-truck-field"></i></span>
          <div><h3>Tambah Distributor</h3><p>Data pemasok atau pengirim barang</p></div>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="input-group"><label htmlFor="dist-nama">Nama Distributor *</label>
          <input id="dist-nama" name="nama" required maxLength="120" placeholder="Nama perusahaan / pemasok" value={form.nama} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="dist-kontak">Kontak / Telepon</label>
          <input id="dist-kontak" name="kontak" maxLength="80" placeholder="Nomor telepon" value={form.kontak} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="dist-email">Email</label>
          <input id="dist-email" name="email" type="email" placeholder="email@distributor.com" value={form.email} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="dist-alamat">Alamat</label>
          <input id="dist-alamat" name="alamat" maxLength="300" placeholder="Alamat distributor" value={form.alamat} onChange={ubah} /></div>
        <div className="input-group"><label htmlFor="dist-catatan">Catatan</label>
          <input id="dist-catatan" name="catatan" maxLength="500" placeholder="Informasi tambahan" value={form.catatan} onChange={ubah} /></div>
        <button className="btn btn-primary" type="submit"><i className="fa-solid fa-plus"></i> Simpan Distributor</button>
      </form>
    </section>
  );
}
