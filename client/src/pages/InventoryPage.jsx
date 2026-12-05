import { useRef, useState } from 'react';
import { barangApi } from '../api/client';
import BarangForm from '../components/BarangForm';
import BarangTable from '../components/BarangTable';
import { useToast } from '../context/ToastContext';

// Halaman Data Barang: CRUD lengkap (create, read, update, delete).
export default function InventoryPage({ barang, isAdmin, muatUlang }) {
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const halaman = useRef(null);

  function mulaiEdit(item) {
    setEditing(item);
    halaman.current?.scrollIntoView({ behavior: 'smooth' });
  }

  async function hapus(item) {
    if (!window.confirm(`Hapus barang "${item?.nama || 'ini'}" dari inventaris?`)) return;
    try {
      await barangApi.remove(item.id);
      if (editing?.id === item.id) setEditing(null);
      await muatUlang();
      toast('Barang berhasil dihapus.');
    } catch (error) {
      toast('Gagal menghapus: ' + error.message);
    }
  }

  async function setelahSimpan(modeEdit) {
    await muatUlang();
    setEditing(null);
    toast(modeEdit ? 'Data barang berhasil diperbarui.' : 'Barang berhasil ditambahkan.');
  }

  return (
    <section className="inventory-section page-section active-page" ref={halaman}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">INVENTORY MANAGEMENT</p>
          <h2>Data Inventaris</h2>
          <p className="muted">Tambah, cari, dan perbarui data barang.</p>
        </div>
      </div>
      <div className="content-grid">
        <BarangForm key={editing?.id || 'baru'} editing={editing}
          onSaved={setelahSimpan} onCancel={() => setEditing(null)} />
        <BarangTable barang={barang} isAdmin={isAdmin} onEdit={mulaiEdit} onDelete={hapus} />
      </div>
    </section>
  );
}
