import { HALAMAN } from '../constants';

export default function Sidebar({ halamanAktif, onPilih, isAdmin, terbuka, onLogout }) {
  const menu = HALAMAN.filter((h) => !h.adminOnly || isAdmin);
  return (
    <aside className={`sidebar${terbuka ? ' open' : ''}`}>
      <a className="brand sidebar-brand" href="#" aria-label="InvenPro" onClick={(e) => e.preventDefault()}>
        <span className="brand-mark"><i className="fa-solid fa-boxes-stacked"></i></span>
        <span>Inven<span className="brand-accent">Pro</span></span>
      </a>
      <div className="side-label">MENU UTAMA</div>
      <nav className="menu">
        {menu.map((h) => (
          <button key={h.id} type="button"
            className={`menu-item${halamanAktif === h.id ? ' active' : ''}`}
            onClick={() => onPilih(h.id)}>
            <i className={`fa-solid ${h.icon}`}></i><span>{h.menu}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card">
          <span className="help-icon"><i className="fa-regular fa-circle-question"></i></span>
          <strong>Butuh bantuan?</strong>
          <p>Kelola data inventaris dengan teliti dan rutin.</p>
        </div>
        <button className="logout-btn" type="button" onClick={onLogout}>
          <i className="fa-solid fa-arrow-right-from-bracket"></i><span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
