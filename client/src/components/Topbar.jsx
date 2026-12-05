import NotificationBell from './NotificationBell';
import ProfileMenu from './ProfileMenu';

const tanggalHariIni = () => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date());

export default function Topbar({ halaman, user, barang, onToggleMenu, onLogout }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn mobile-menu" type="button" aria-label="Buka menu" onClick={onToggleMenu}>
          <i className="fa-solid fa-bars"></i>
        </button>
        <div>
          <p className="eyebrow">{halaman.eyebrow}</p>
          <h1>{halaman.judul}</h1>
        </div>
      </div>
      <div className="topbar-right">
        <div className="date-chip"><i className="fa-regular fa-calendar"></i><span>{tanggalHariIni()}</span></div>
        <NotificationBell barang={barang} />
        <ProfileMenu user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}
