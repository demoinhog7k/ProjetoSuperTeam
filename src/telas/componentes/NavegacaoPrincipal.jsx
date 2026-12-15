import { NavLink, useLocation } from 'react-router-dom';

const linksPublicos = [['Início', '/'], ['Quem somos', '/sobre']];
const linksMembros = [['Início', '/membro'], ['Blog', '/blog'], ['Comunidade', '/comunidade'], ['Eventos', '/eventos'], ['Mensagens', '/mensagens'], ['Quem somos', '/membro/sobre']];
const linksAdministrativos = [['Painel', '/admin'], ['Gerenciar blog', '/admin/blog'], ['Gerenciar eventos', '/admin?aba=Eventos'], ['Comunidade', '/comunidade']];

export function NavegacaoPrincipal({ role, unreadEventCount = 0 }) {
    const location = useLocation();
    const links = role === 'ADMIN' ? linksAdministrativos : role === 'MEMBER' ? linksMembros : linksPublicos;

    return <nav className="primary-nav" aria-label="Navegação principal">
        {links.map(([rotulo, caminho]) => {
            const eventCount = caminho === '/eventos' && role === 'MEMBER' ? unreadEventCount : 0;
            const active = caminho === '/admin?aba=Eventos'
                ? location.pathname === '/admin' && location.search.includes('aba=Eventos')
                : undefined;
            return <NavLink
                end={caminho === '/' || caminho === '/admin'}
                className={({ isActive }) => (
                    active ?? (isActive && (caminho !== '/admin' || !location.search))
                ) ? 'active' : ''}
                to={caminho}
                key={caminho}
                aria-label={eventCount ? `${rotulo}, ${eventCount} novos eventos` : rotulo}
            >
                {rotulo}{eventCount > 0 && <span className="notification-badge">{eventCount > 99 ? '99+' : eventCount}</span>}
            </NavLink>;
        })}
    </nav>;
}
