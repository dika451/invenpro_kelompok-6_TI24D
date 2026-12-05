import { useEffect, useRef, useState } from 'react';
import { barangApi } from '../api/client';
import { FOTO_TIPE_VALID, KATEGORI, KONDISI, MAX_PHOTO_SIZE } from '../constants';
import { useToast } from '../context/ToastContext';
import { buatKodeBarang, tanggalLokalISO } from '../utils/format';

const formKosong = () => ({
  nama: '', kategori: '', stok: '', harga: '0', lokasi: '',
  tanggal_masuk: tanggalLokalISO(), kondisi: 'Baik'
});

const formDariBarang = (b) => ({
  nama: b.nama || '',
  kategori: b.kategori || '',
  stok: String(b.stok ?? ''),
  harga: String(b.harga ?? 0),
  lokasi: b.lokasi || '',
  tanggal_masuk: b.tanggal_masuk || '',
  kondisi: b.kondisi || 'Baik'
});

async function unggahFoto(file) {
  if (!FOTO_TIPE_VALID.includes(file.type)) throw new Error('Format foto harus JPG, PNG, atau WEBP.');
  if (file.size > MAX_PHOTO_SIZE) throw new Error('Ukuran foto maksimal 3 MB.');
  const hasil = await barangApi.upload(file);
  return hasil.url;
}

// Form tambah / edit barang. Gunakan prop `key` agar state ter-reset saat mode berganti.
export default function BarangForm({ editing, onSaved, onCancel }) {
  const toast = useToast();
  const [form, setForm] = useState(() => (editing ? formDariBarang(editing) : formKosong()));
  const [fotoBaru, setFotoBaru] = useState(null);
  const [previewBaru, setPreviewBaru] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);
  const inputFoto = useRef(null);

  const fotoLama = editing?.foto_url || '';
  const previewUrl = previewBaru || fotoLama;

  useEffect(() => () => { if (previewBaru) URL.revokeObjectURL(previewBaru); }, [previewBaru]);

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  function pilihFoto(e) {
    const file = e.target.files[0] || null;
    setFotoBaru(file);
    setPreviewBaru(file ? URL.createObjectURL(file) : '');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nama = form.nama.trim();
    const stok = Number(form.stok);
    const harga = Number(form.harga || 0);

    if (!nama || !form.kategori || !Number.isInteger(stok) || stok < 1 || !Number.isFinite(harga) || harga < 0) {
      toast('Periksa kembali nama, kategori, stok, dan harga barang.');
      return;
    }

    setMenyimpan(true);
    try {
      let fotoUrl = fotoLama;
      if (fotoBaru) fotoUrl = await unggahFoto(fotoBaru);

      const payload = {
        nama, kategori: form.kategori, stok, harga,
        lokasi: form.lokasi.trim(),
        tanggal_masuk: form.tanggal_masuk || tanggalLokalISO(),
        kondisi: form.kondisi || 'Baik',
        foto_url: fotoUrl || null
      };

      if (editing) {
        await barangApi.update(editing.id, payload);
      } else {
        await barangApi.create({ ...payload, kode_barang: buatKodeBarang() });
      }
      await onSaved(Boolean(editing));
      if (!editing) {
        setForm(formKosong());
        setFotoBaru(null);
        setPreviewBaru('');
        if (inputFoto.current) inputFoto.current.value = '';
      }
    } catch (error) {
      console.error('Gagal menyimpan data barang:', error);
      toast((editing ? 'Gagal memperbarui: ' : 'Gagal menyimpan: ') + error.message);
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-icon"><i className="fa-solid fa-plus"></i></span>
          <div>
            <h3>{editing ? 'Edit Data Barang' : 'Tambah Barang'}</h3>
            <p>Lengkapi informasi barang</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="nama-barang">Nama Barang *</label>
          <input type="text" id="nama-barang" name="nama" placeholder="Contoh: Laptop Asus" maxLength="100"
            value={form.nama} onChange={ubah} required />
        </div>
        <div className="input-group">
          <label htmlFor="kategori-barang">Kategori *</label>
          <select id="kategori-barang" name="kategori" value={form.kategori} onChange={ubah} required>
            <option value="">Pilih kategori</option>
            {KATEGORI.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="stok-barang">Jumlah Stok *</label>
          <input type="number" id="stok-barang" name="stok" placeholder="Masukkan jumlah stok" min="1" step="1"
            value={form.stok} onChange={ubah} required />
        </div>
        <div className="input-group">
          <label htmlFor="harga-barang">Harga per Unit (Rp)</label>
          <input type="number" id="harga-barang" name="harga" placeholder="Contoh: 2500000" min="0" step="100"
            value={form.harga} onChange={ubah} />
        </div>
        <div className="input-group">
          <label htmlFor="lokasi-barang">Lokasi Penyimpanan</label>
          <input type="text" id="lokasi-barang" name="lokasi" placeholder="Contoh: Gudang A / Rak 02" maxLength="120"
            value={form.lokasi} onChange={ubah} />
        </div>
        <div className="input-group">
          <label htmlFor="tanggal-masuk">Tanggal Masuk</label>
          <input type="date" id="tanggal-masuk" name="tanggal_masuk" value={form.tanggal_masuk} onChange={ubah} />
        </div>
        <div className="input-group">
          <label htmlFor="kondisi-barang">Kondisi Barang</label>
          <select id="kondisi-barang" name="kondisi" value={form.kondisi} onChange={ubah}>
            {KONDISI.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="foto-barang">Foto Barang</label>
          <input type="file" id="foto-barang" ref={inputFoto} accept="image/png,image/jpeg,image/webp" onChange={pilihFoto} />
          <small className="field-help">JPG, PNG, atau WEBP. Maksimal 3 MB.</small>
          {previewUrl && (
            <div className="photo-preview">
              <img src={previewUrl} alt="Pratinjau foto barang" />
              <span>{previewBaru ? 'Foto baru dipilih' : 'Foto saat ini'}</span>
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={menyimpan}>
          {menyimpan
            ? <><i className="fa-solid fa-spinner fa-spin"></i> Menyimpan...</>
            : editing
              ? <><i className="fa-solid fa-floppy-disk"></i> Simpan Perubahan</>
              : <><i className="fa-solid fa-plus"></i> Tambah Barang</>}
        </button>
        {editing && (
          <button type="button" className="btn btn-light" style={{ display: 'block' }} onClick={onCancel}>Batal Edit</button>
        )}
      </form>

      <div className="form-hint">
        <i className="fa-regular fa-lightbulb"></i>
        <span>Kolom bertanda * wajib diisi. Informasi lainnya dapat dilengkapi sesuai kebutuhan.</span>
      </div>
    </section>
  );
}
