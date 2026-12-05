import { useCallback, useRef, useState } from 'react';
import { useClickOutside } from '../hooks/useClickOutside';

export default function ProfileMenu({ user, onLogout }) {
  const [buka, setBuka] = useState(false);
  const ref = useRef(null);
  const tutup = useCallback(() => setBuka(false), []);
  useClickOutside(ref, tutup);

  const nama = user.nama || user.email || 'Pengguna';
  const huruf = nama.charAt(0).toUpperCase();
  const role = user.role === 'admin' ? 'Administrator' : 'Petugas';

  return (
    <div className="profile-menu-wrap" ref={ref}>
      <button className="profile-chip" type="button" aria-expanded={buka} onClick={() => setBuka((v) => !v)}>
        <div className="avatar">{huruf}</div>
        <div className="profile-copy"><strong>{nama}</strong><span>{role}</span></div>
        <i className="fa-solid fa-chevron-down"></i>
      </button>

      {buka && (
        <div className="profile-dropdown">
          <div className="dropdown-profile-info">
            <div className="avatar">{huruf}</div>
            <div><strong>{nama}</strong><span>{user.email || ''}</span></div>
          </div>
          <div className="dropdown-divider"></div>
          <button type="button" className="dropdown-logout" onClick={onLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </div>
      )}
    </div>
  );
}
