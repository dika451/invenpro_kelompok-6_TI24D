import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, ambilToken, hapusToken, setUnauthorizedHandler, simpanToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [memuat, setMemuat] = useState(Boolean(ambilToken()));

  // Jika server menjawab 401 di mana pun, kembali ke halaman login.
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
  }, []);

  // Pulihkan sesi dari token yang tersimpan.
  useEffect(() => {
    if (!ambilToken()) return;
    authApi.me()
      .then(setUser)
      .catch(() => hapusToken())
      .finally(() => setMemuat(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const hasil = await authApi.login(email, password);
    simpanToken(hasil.token);
    try {
      const profil = await authApi.me();
      setUser(profil);
      return profil;
    } catch {
      hapusToken();
      throw new Error('Profil pengguna tidak ditemukan. Hubungi Admin.');
    }
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch { /* abaikan */ }
    hapusToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, memuat, isAdmin: user?.role === 'admin', login, logout }),
    [user, memuat, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
