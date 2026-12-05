import { useCallback, useEffect, useState } from 'react';
import { userApi } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function UsersPage({ currentUser }) {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [memuat, setMemuat] = useState(true);

  const muat = useCallback(async () => {
    try {
      setUsers(await userApi.list());
    } catch (error) {
      console.error('Gagal memuat daftar pengguna:', error);
      toast('Gagal memuat daftar pengguna');
    } finally {
      setMemuat(false);
    }
  }, [toast]);

  useEffect(() => { muat(); }, [muat]);

  async function ubahRole(user) {
    const roleBaru = user.role === 'admin' ? 'petugas' : 'admin';
    if (!window.confirm(`Apakah Anda yakin ingin mengubah hak akses menjadi ${roleBaru.toUpperCase()}?`)) return;
    try {
      await userApi.ubahRole(user.id, roleBaru);
      toast('Hak akses berhasil diubah');
      await muat();
    } catch (error) {
      toast('Gagal mengubah hak akses: ' + error.message);
    }
  }

  return (
    <section className="page-section active-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">USER MANAGEMENT</p>
          <h2>Manajemen Pengguna</h2>
          <p className="muted">Kelola akun dan hak akses pengguna InvenPro.</p>
        </div>
      </div>
      <section className="panel">
        <div className="table-heading">
          <div><h3>Daftar Pengguna</h3><p className="muted">Informasi akun Admin dan Petugas.</p></div>
          <span className="data-count">{users.length} pengguna</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>No.</th><th>Nama</th><th>Email</th><th>Hak Akses</th><th>Aksi</th></tr></thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="5" className="empty-state">{memuat ? 'Memuat data pengguna...' : 'Belum ada pengguna.'}</td></tr>
              ) : users.map((u, i) => (
                <tr key={u.id}>
                  <td>{i + 1}</td>
                  <td>{u.nama || '-'}</td>
                  <td>{u.email || '-'}</td>
                  <td>{u.role === 'admin' ? 'Admin' : 'Petugas'}</td>
                  <td>
                    {u.id !== currentUser.id
                      ? <button type="button" className="btn" onClick={() => ubahRole(u)}>Jadikan {u.role === 'admin' ? 'Petugas' : 'Admin'}</button>
                      : 'Akun sendiri'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
