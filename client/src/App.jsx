import { useAuth } from './context/AuthContext';
import LoginPage from './components/LoginPage';
import AppShell from './components/AppShell';

export default function App() {
  const { user, memuat } = useAuth();
  if (memuat) return null;
  return user ? <AppShell /> : <LoginPage />;
}
