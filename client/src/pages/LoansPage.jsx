import { distributorApi, peminjamanApi } from '../api/client';
import DistributorForm from '../components/DistributorForm';
import DistributorTable from '../components/DistributorTable';
import PeminjamanForm from '../components/PeminjamanForm';
import PeminjamanTable from '../components/PeminjamanTable';
import { KONDISI } from '../constants';
import { useToast } from '../context/ToastContext';

export default function LoansPage({ barang, distributor, peminjaman, muatUlang }) {
  const toast = useToast();

  async function hapusDistributor(d) {
    if (!window.confirm('Hapus data distributor ini? Riwayat transaksi yang sudah tercatat tetap tersimpan.')) return;
    try {
      await distributorApi.remove(d.id);
      await muatUlang();
      toast('Distributor berhasil dihapus.');
    } catch (error) {
      toast('Gagal menghapus distributor: ' + error.message);
    }
  }

  async function terimaKembali(loan, sisa) {
    const jumlahInput = window.prompt(`Jumlah unit yang dikembalikan (maksimal ${sisa}):`, String(sisa));
    if (jumlahInput === null) return;
    const jumlah = Number(jumlahInput);
    if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > sisa) {
      toast(`Masukkan jumlah antara 1 sampai ${sisa}.`);
      return;
    }
    const kondisi = window.prompt('Kondisi barang saat kembali: ketik Baik, Perlu Perbaikan, atau Rusak', 'Baik');
    if (kondisi === null) return;
    const kondisiValid = KONDISI.find((v) => v.toLowerCase() === kondisi.trim().toLowerCase());
    if (!kondisiValid) {
      toast('Kondisi harus Baik, Perlu Perbaikan, atau Rusak.');
      return;
    }
    const catatan = window.prompt('Catatan pengembalian (opsional):', '') || '';
    try {
      await peminjamanApi.kembali(loan.id, { jumlah, kondisi: kondisiValid, catatan });
      await muatUlang();
      toast(kondisiValid === 'Baik'
        ? 'Pengembalian dicatat. Barang kembali ke stok tersedia.'
        : 'Pengembalian dicatat. Unit tidak ditambahkan ke stok tersedia karena perlu pemeriksaan.');
    } catch (error) {
      toast('Pengembalian gagal: ' + error.message);
    }
  }

  return (
    <section className="page-section active-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ASSET DISTRIBUTION &amp; LOAN</p>
          <h2>Distributor &amp; Peminjaman</h2>
          <p className="muted">Kelola pemasok, peminjaman, pengembalian, dan lokasi barang yang sedang digunakan.</p>
        </div>
      </div>
      <div className="transaction-grid">
        <DistributorForm onSaved={muatUlang} />
        <PeminjamanForm barang={barang} onSaved={muatUlang} />
      </div>
      <DistributorTable data={distributor} onHapus={hapusDistributor} />
      <PeminjamanTable data={peminjaman} onKembali={terimaKembali} />
    </section>
  );
}
