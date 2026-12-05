import { useCallback, useEffect, useState } from 'react';
import { barangApi, distributorApi, peminjamanApi, transaksiApi } from '../api/client';
import { useToast } from '../context/ToastContext';

// Memuat dan menyimpan seluruh data inventaris yang dipakai banyak halaman.
export function useInventoryData() {
  const toast = useToast();
  const [barang, setBarang] = useState([]);
  const [transaksi, setTransaksi] = useState([]);
  const [distributor, setDistributor] = useState([]);
  const [peminjaman, setPeminjaman] = useState([]);

  const muatUlang = useCallback(async () => {
    try {
      const [b, t, d, p] = await Promise.all([
        barangApi.list(),
        transaksiApi.list(),
        distributorApi.list(),
        peminjamanApi.list()
      ]);
      setBarang(b);
      setTransaksi(t);
      setDistributor(d);
      setPeminjaman(p);
    } catch (error) {
      console.error('Gagal memuat data:', error);
      toast('Data gagal dimuat: ' + error.message);
    }
  }, [toast]);

  useEffect(() => { muatUlang(); }, [muatUlang]);

  return { barang, transaksi, distributor, peminjaman, muatUlang };
}
