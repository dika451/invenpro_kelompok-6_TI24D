import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [proses, setProses] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setProses(true);
    setError('');
    try {
      const profil = await login(email.trim(), password);
      toast('Berhasil masuk sebagai ' + (profil.role === 'admin' ? 'Admin' : 'Petugas'));
    } catch (err) {
      setError('Login gagal: ' + err.message);
      setProses(false);
    }
  }

  return (
    <section className="login-page">
      <div className="login-decoration"><span></span><span></span><span></span></div>
      <div className="login-box">
        <div className="brand brand-login">
          <span className="brand-mark"><i className="fa-solid fa-boxes-stacked"></i></span>
          <span>Inven<span className="brand-accent">Pro</span></span>
        </div>
        <p className="eyebrow">INVENTORY MANAGEMENT SYSTEM</p>
        <h1>Selamat datang kembali</h1>
        <p className="muted login-intro">Masuk untuk mengelola dan memantau inventaris Anda.</p>
        <form onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="login-email">Email</label>
          <div className="field-wrap">
            <i className="fa-regular fa-envelope"></i>
            <input type="email" id="login-email" placeholder="nama@email.com" autoComplete="username"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <label className="field-label" htmlFor="login-password">Password</label>
          <div className="field-wrap">
            <i className="fa-solid fa-lock"></i>
            <input type="password" id="login-password" placeholder="Masukkan password" autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary login-submit" disabled={proses}>
            {proses
              ? <><i className="fa-solid fa-spinner fa-spin"></i> Memproses...</>
              : <>Masuk ke InvenPro <i className="fa-solid fa-arrow-right"></i></>}
          </button>
          <p className="form-error" role="alert">{error}</p>
        </form>
        <p className="login-foot">InvenPro <span>•</span> Kelola inventaris lebih mudah</p>
      </div>
    </section>
  );
}
