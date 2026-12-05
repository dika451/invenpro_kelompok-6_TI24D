import { useEffect, useState } from 'react';
import { activityApi } from '../api/client';

export default function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState('memuat'); // memuat | siap | gagal

  useEffect(() => {
    activityApi.list()
      .then((data) => { setLogs(data); setStatus('siap'); })
      .catch((error) => { console.error('Gagal memuat Activity Log:', error); setStatus('gagal'); });
  }, []);

  const pesanKosong = status === 'memuat' ? 'Memuat riwayat aktivitas...'
    : status === 'gagal' ? 'Gagal memuat riwayat aktivitas.' : 'Belum ada aktivitas.';

  return (
    <section className="page-section active-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">SYSTEM MONITORING</p>
          <h2>Activity Log</h2>
          <p className="muted">Riwayat aktivitas Admin dan Petugas dalam sistem InvenPro.</p>
        </div>
      </div>
      <section className="panel table-panel">
        <div className="table-heading">
          <div><h3>Riwayat Aktivitas</h3><p className="muted">Aktivitas terbaru pengguna</p></div>
          <span className="data-count">{logs.length} aktivitas</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>No.</th><th>Pengguna</th><th>Aktivitas</th><th>Detail</th><th>Waktu</th></tr></thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan="5" className="empty-state">{pesanKosong}</td></tr>
              ) : logs.map((log, i) => (
                <tr key={log.id}>
                  <td>{i + 1}</td>
                  <td>{log.nama_pengguna || 'Pengguna'}</td>
                  <td>{log.aktivitas || '-'}</td>
                  <td>{log.detail || '-'}</td>
                  <td>{new Date(log.created_at).toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
