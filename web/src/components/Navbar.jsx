import { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { AuthContext } from '../context/AuthContext';

const Barra = styled.nav`
  background: #252047;
  color: white;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  padding: 16px max(20px, calc((100% - 1060px) / 2));
  a { color: white; text-decoration: none; }
  a.active { border-bottom: 2px solid #c3a6ff; }
`;

const Marca = styled(Link)`
  font-size: 23px;
  font-weight: bold;
  margin-right: auto;
`;

const Nome = styled.span`
  color: #ddd4f0;
  overflow-wrap: anywhere;
`;

export default function Navbar() {
  const { token, usuario, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  function sair() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <Barra aria-label="Navegação principal">
      <Marca to="/">♫ SoundRate</Marca>
      {token && usuario ? (
        <>
          <NavLink to="/albuns">Álbuns</NavLink>
          {usuario.role === 'admin' && <NavLink to="/aprovacoes">Aprovações</NavLink>}
          <Nome>{usuario.nome}</Nome>
          <button onClick={sair}>Sair</button>
        </>
      ) : (
        <>
          <NavLink to="/login">Login</NavLink>
          <NavLink to="/registrar">Registrar</NavLink>
        </>
      )}
    </Barra>
  );
}
