import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [pesan, setPesan] = useState('');
  const [tampil, setTampil] = useState(false);
  const timer = useRef(null);

  const tampilkanToast = useCallback((teks) => {
    setPesan(teks);
    setTampil(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTampil(false), 3500);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={tampilkanToast}>
      {children}
      <div className={`toast${tampil ? ' show' : ''}`} role="status" aria-live="polite">
        <i className="fa-solid fa-circle-check"></i>
        <span>{pesan}</span>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
