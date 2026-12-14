import { Navigate, useLocation } from 'react-router-dom';
import { usarControladorSite } from '../../controladores/ControladorSite.jsx';

export function RotaProtegida({ children: filhos, roles: papeisAutorizados }) {
    const { account: conta, isLoading: estaCarregando } = usarControladorSite();
    const location = useLocation();

    if (estaCarregando) return <main className="content-width empty-state"><p>Conectando à comunidade…</p></main>;
    if (!conta) return <Navigate to="/login" state={{ from: `${location.pathname}${location.search}` }} replace />;
    if (conta.status !== 'ACTIVE') return <Navigate to="/login" replace />;
    if (papeisAutorizados && !papeisAutorizados.includes(conta.role)) {
        return <Navigate to={conta.role === 'ADMIN' ? '/admin' : '/membro'} replace />;
    }

    return filhos;
}
