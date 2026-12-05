import { useEffect } from 'react';

// Memanggil handler saat pengguna mengklik di luar elemen ref (untuk menutup dropdown).
export function useClickOutside(ref, handler) {
  useEffect(() => {
    const dengar = (event) => {
      if (ref.current && !ref.current.contains(event.target)) handler();
    };
    document.addEventListener('click', dengar);
    return () => document.removeEventListener('click', dengar);
  }, [ref, handler]);
}
