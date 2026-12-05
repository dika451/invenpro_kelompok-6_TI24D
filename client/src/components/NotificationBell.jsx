import { useCallback, useRef, useState } from 'react';
import { useClickOutside } from '../hooks/useClickOutside';

// Notifikasi stok: barang dengan stok <= 5
export default function NotificationBell({ barang }) {
  const [buka, setBuka] = useState(false);
  const ref = useRef(null);
  const tutup = useCallback(() => setBuka(false), []);
  useClickOutside(ref, tutup);

  const bermasalah = barang.filter((b) => Number(b.stok) <= 5);

  return (
    <div className="notification-wrap" ref={ref}>
      <button type="button" className="notification-toggle" aria-label="Notifikasi"
        aria-expanded={buka} onClick={() => setBuka((v) => !v)}>
        <i className="fa-regular fa-bell"></i>
        <span className="notification-badge">{bermasalah.length > 99 ? '99+' : bermasalah.length}</span>
      </button>

      {buka && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <strong>Notifikasi</strong>
              <span>{bermasalah.length} barang perlu diperiksa</span>
            </div>
            <span className="notification-status">LIVE</span>
          </div>
          <div className="notification-list">
            {bermasalah.length === 0 ? (
              <div className="notification-empty">
                <i className="fa-solid fa-circle-check"></i>
                <p>Semua stok barang dalam kondisi aman.</p>
              </div>
            ) : bermasalah.map((b) => {
              const habis = Number(b.stok) <= 0;
              return (
                <div className="notification-item" key={b.id}>
                  <div className={`notification-icon ${habis ? 'danger' : 'warning'}`}>
                    <i className={habis ? 'fa-solid fa-circle-exclamation' : 'fa-solid fa-triangle-exclamation'}></i>
                  </div>
                  <div className="notification-content">
                    <strong>{habis ? 'Stok Barang Habis' : 'Stok Barang Menipis'}</strong>
                    <p>{b.nama || 'Barang tanpa nama'} — Sisa stok: {Number(b.stok)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
