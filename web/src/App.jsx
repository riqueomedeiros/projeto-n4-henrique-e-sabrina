import { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Registrar from './pages/Registrar';
import Albuns from './pages/Albuns';
import Aprovacoes from './pages/Aprovacoes';

function PrivateRoute({ children, admin = false }) {
  const { token, usuario } = useContext(AuthContext);
  if (!token || !usuario) return <Navigate to="/login" replace />;
  if (admin && usuario.role !== 'admin') return <Navigate to="/albuns" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { token, usuario } = useContext(AuthContext);
  return token && usuario ? <Navigate to="/albuns" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/albuns" replace />} />
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/registrar" element={<PublicRoute><Registrar /></PublicRoute>} />
            <Route path="/albuns" element={<PrivateRoute><Albuns /></PrivateRoute>} />
            <Route path="/aprovacoes" element={<PrivateRoute admin><Aprovacoes /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
