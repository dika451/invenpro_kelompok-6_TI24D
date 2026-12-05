import { useState } from 'react';
import { HALAMAN } from '../constants';
import { useAuth } from '../context/AuthContext';
import { useInventoryData } from '../hooks/useInventoryData';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import DashboardPage from '../pages/DashboardPage';
import InventoryPage from '../pages/InventoryPage';
import TransactionsPage from '../pages/TransactionsPage';
import LoansPage from '../pages/LoansPage';
import ReportsPage from '../pages/ReportsPage';
import UsersPage from '../pages/UsersPage';
import ActivityPage from '../pages/ActivityPage';

// Kerangka aplikasi setelah login: sidebar, topbar, dan halaman aktif.
export default function AppShell() {
  const { user, isAdmin, logout } = useAuth();
  const data = useInventoryData();
  const [halamanId, setHalamanId] = useState('overview');
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);

  const halaman = HALAMAN.find((h) => h.id === halamanId) || HALAMAN[0];

  function pilihHalaman(id) {
    setHalamanId(id);
    setSidebarTerbuka(false);
  }

  return (
    <div className="app-shell">
      <Sidebar halamanAktif={halamanId} onPilih={pilihHalaman} isAdmin={isAdmin}
        terbuka={sidebarTerbuka} onLogout={logout} />
      <main className="main-content">
        <Topbar halaman={halaman} user={user} barang={data.barang}
          onToggleMenu={() => setSidebarTerbuka((v) => !v)} onLogout={logout} />

        {halamanId === 'overview' && <DashboardPage barang={data.barang} />}
        {halamanId === 'inventory' && <InventoryPage barang={data.barang} isAdmin={isAdmin} muatUlang={data.muatUlang} />}
        {halamanId === 'transactions' && (
          <TransactionsPage barang={data.barang} transaksi={data.transaksi}
            distributor={data.distributor} muatUlang={data.muatUlang} />
        )}
        {halamanId === 'loans' && (
          <LoansPage barang={data.barang} distributor={data.distributor}
            peminjaman={data.peminjaman} muatUlang={data.muatUlang} />
        )}
        {halamanId === 'reports' && (
          <ReportsPage barang={data.barang} transaksi={data.transaksi}
            distributor={data.distributor} peminjaman={data.peminjaman} />
        )}
        {halamanId === 'activity' && isAdmin && <ActivityPage />}
        {halamanId === 'users' && isAdmin && <UsersPage currentUser={user} />}

        <footer className="app-footer">
          <span>© {new Date().getFullYear()} InvenPro</span>
          <span>Sistem Informasi Inventaris</span>
        </footer>
      </main>
    </div>
  );
}
