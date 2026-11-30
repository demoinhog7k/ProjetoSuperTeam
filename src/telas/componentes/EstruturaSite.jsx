import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { usarControladorSite } from '../../controladores/ControladorSite.jsx';
import superTeamLogo from '../../recursos/logotipo-redondo-super-team.jpg';

const linksPublicos = [['Início', '/'], ['Quem somos', '/sobre'], ['Blog', '/blog']];
const linksMembros = [['Início', '/membro'], ['Blog', '/blog'], ['Comunidade', '/comunidade'], ['Eventos', '/eventos'], ['Mensagens', '/mensagens'], ['Perfil', '/perfil'], ['Quem somos', '/membro/sobre']];
const linksAdministrativos = [['Painel', '/admin'], ['Gerenciar blog', '/admin/blog'], ['Blog público', '/blog']];

export function EstruturaSite({ children: filhos }) {
    const {
        account: conta, profile: perfil, sair, voltarAoInicio, unreadEventCount, atualizarDados, setActiveConversation,
        notifications, unreadNotificationCount, atualizarNotificacoes, marcarNotificacoesLidas,
        responderSolicitacaoConversa, decidirInscricaoEvento, notificar
    } = usarControladorSite();
    const location = useLocation();
    const contentRef = useRef(null);
    const links = conta?.role === 'ADMIN' ? linksAdministrativos : conta ? linksMembros : linksPublicos;
    const adminPage = location.pathname.startsWith('/admin');

    useEffect(() => {
        window.scrollTo(0, 0);
        const main = contentRef.current?.querySelector('main');
        if (!main) return;
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
    }, [location.pathname]);

    return <div className="site-frame">
        <a className="skip-link" href="#main-content">Pular para o conteúdo</a>
        <header className={`site-header ${adminPage ? 'admin-header' : ''}`}>
            <Link className="brand" to={conta?.role === 'ADMIN' ? '/admin' : conta ? '/membro' : '/'} aria-label="Super TEAM, início">
                <img className="brand-symbol" src={superTeamLogo} alt="" /><span><strong>Super TEAM</strong><small>{conta?.role === 'ADMIN' ? 'ÁREA ADMINISTRATIVA' : conta ? 'COMUNIDADE' : 'AUTISMO ADULTO · PRESIDENTE PRUDENTE'}</small></span>
            </Link>
            <nav className="primary-nav" aria-label="Navegação principal">
                {links.map(([rotulo, caminho]) => {
                    const eventCount = caminho === '/eventos' && conta?.role === 'MEMBER' ? unreadEventCount : 0;
                    return <NavLink end={caminho === '/'} className={({ isActive }) => isActive ? 'active' : ''} to={caminho} key={caminho} aria-label={eventCount ? `${rotulo}, ${eventCount} novos eventos` : rotulo}>
                        {rotulo}{eventCount > 0 && <span className="notification-badge">{eventCount > 99 ? '99+' : eventCount}</span>}
                    </NavLink>;
                })}
            </nav>
            <div className="header-actions">
                {conta ? <>{conta.role === 'MEMBER' && <SinoNotificacoes
                    notifications={notifications}
                    unreadCount={unreadNotificationCount}
                    atualizarDados={atualizarDados}
                    atualizarNotificacoes={atualizarNotificacoes}
                    marcarNotificacoesLidas={marcarNotificacoesLidas}
                    responderSolicitacaoConversa={responderSolicitacaoConversa}
                    decidirInscricaoEvento={decidirInscricaoEvento}
                    setActiveConversation={setActiveConversation}
                    notificar={notificar}
                    perfil={{ nome: conta.name, foto: perfil.profilePhoto }}
                />}
                    {conta.role === 'MEMBER' ? <Link className="account-name" to="/perfil"><ImagemPerfil name={conta.name} photo={perfil.profilePhoto} nomeClasse="header-avatar" />{conta.name}</Link> : <span className="account-name">{conta.name}</span>}
                    <button className="text-button" type="button" onClick={voltarAoInicio}>{conta.role === 'ADMIN' ? 'Voltar ao painel' : 'Voltar ao início'}</button><button className="text-button" type="button" onClick={sair}>Encerrar sessão</button></> : <><Link className="header-login" to="/login">Entrar</Link><Link className="button button-small" to="/cadastro">Fazer parte <span aria-hidden="true">→</span></Link></>}
            </div>
        </header>
        <div className="site-content" id="main-content" ref={contentRef}>{filhos}</div>
        <footer className="site-footer"><div className="footer-main"><div><Link className="brand footer-brand" to="/"><img className="brand-symbol" src={superTeamLogo} alt="" /><span><strong>Super TEAM</strong><small>EMPODERAMENTO E EMANCIPAÇÃO SOCIAL</small></span></Link><p>Uma comunidade de apoio, informação e convivência para adultos autistas em Presidente Prudente e região.</p></div><div><strong>Navegue</strong><Link to="/sobre">Quem somos</Link><Link to="/blog">Conteúdos</Link><Link to="/eventos">Encontros e eventos</Link></div><div><strong>Contato</strong><span>Presidente Prudente · SP</span><a href="tel:+5518996391082">(18) 99639-1082</a><span>Rua Dona Leocrizia, 155 · Jardim Planalto</span></div></div><div className="footer-bottom"><span>© 2026 Super TEAM</span><span>Informações acolhedoras, respeito às diferenças e privacidade.</span></div></footer>
    </div>;
}

function SinoNotificacoes({
    notifications: notificacoes = [],
    unreadCount: quantidadeNaoLidas = 0,
    atualizarDados,
    atualizarNotificacoes,
    marcarNotificacoesLidas,
    responderSolicitacaoConversa,
    decidirInscricaoEvento,
    setActiveConversation,
    notificar,
    perfil
}) {
    const [aberto, definirAberto] = useState(false);
    const menuRef = useRef(null);
    const navegar = useNavigate();

    useEffect(() => {
        const aoClicarFora = (evento) => {
            if (!menuRef.current?.contains(evento.target)) definirAberto(false);
        };
        const aoPressionarTecla = (evento) => {
            if (evento.key === 'Escape') definirAberto(false);
        };
        document.addEventListener('mousedown', aoClicarFora);
        document.addEventListener('keydown', aoPressionarTecla);
        return () => {
            document.removeEventListener('mousedown', aoClicarFora);
            document.removeEventListener('keydown', aoPressionarTecla);
        };
    }, []);

    const abrirMenu = async () => {
        const proximoEstado = !aberto;
        definirAberto(proximoEstado);
        if (!proximoEstado) return;
        try {
            await atualizarNotificacoes();
        } catch (erro) {
            notificar(erro.message, 'error');
        }
    };

    const responderConversa = async (idConversa, decisao) => {
        const resultado = await responderSolicitacaoConversa(idConversa, decisao);
        if (resultado) definirAberto(false);
    };

    const responderInscricao = async (idEvento, idInscricao, decisao) => {
        const resultado = await decidirInscricaoEvento(idEvento, idInscricao, decisao);
        if (resultado) definirAberto(false);
    };

    const abrirNotificacao = async (evento, item) => {
        evento.preventDefault();
        try {
            const dados = await atualizarDados();
            if (item.conversationAccepted
                && dados.repository.conversations.some((conversa) => conversa.id === item.conversationId)) {
                setActiveConversation(item.conversationId);
            }
            definirAberto(false);
            navegar(item.href);
        } catch (erro) {
            notificar(erro.message, 'error');
        }
    };

    return <div className={`notification-menu${perfil ? ' member-notification-menu' : ''}`} ref={menuRef}>
        <button className="notification-button" type="button" aria-label={`Notificações${quantidadeNaoLidas ? `, ${quantidadeNaoLidas} não lidas` : ''}`} aria-expanded={aberto} onClick={abrirMenu}>
            <span className="material-symbols-outlined" aria-hidden="true">notifications</span>
            {quantidadeNaoLidas > 0 && <span className="notification-badge">{quantidadeNaoLidas > 99 ? '99+' : quantidadeNaoLidas}</span>}
        </button>
        {perfil && <button className="mobile-profile-notification-trigger" type="button" aria-label={`Abrir notificações do perfil${quantidadeNaoLidas ? `, ${quantidadeNaoLidas} não lidas` : ''}`} aria-expanded={aberto} onClick={abrirMenu}>
            <ImagemPerfil name={perfil.nome} photo={perfil.foto} nomeClasse="header-avatar" />
            {quantidadeNaoLidas > 0 && <span className="notification-badge">{quantidadeNaoLidas > 99 ? '99+' : quantidadeNaoLidas}</span>}
        </button>}
        {aberto && <section className="notification-panel" aria-label="Notificações">
            <header><div><strong>Notificações</strong><small>{quantidadeNaoLidas ? `${quantidadeNaoLidas} aguardando atenção` : 'Tudo em dia'}</small></div><button type="button" className="text-button" onClick={marcarNotificacoesLidas}>Marcar como lidas</button></header>
            <div className="notification-list">
                {notificacoes.map((item) => <article className={`notification-item ${item.read ? 'read' : ''}`} key={item.id}>
                    <p>{item.message}</p>
                    {item.type === 'CONVERSATION_REQUEST' && <div className="notification-actions">
                        <button type="button" onClick={() => responderConversa(item.conversationId, 'ACCEPTED')}>Permitir</button>
                        <button type="button" onClick={() => responderConversa(item.conversationId, 'REJECTED')}>Recusar</button>
                    </div>}
                    {item.type === 'CONVERSATION_REQUEST' && item.href && <Link to={item.href} onClick={(evento) => abrirNotificacao(evento, item)}>Ver perfil</Link>}
                    {item.type === 'EVENT_REGISTRATION' && <div className="notification-actions">
                        <button type="button" onClick={() => responderInscricao(item.eventId, item.registrationId, 'APPROVED')}>Aprovar</button>
                        <button type="button" onClick={() => responderInscricao(item.eventId, item.registrationId, 'REJECTED')}>Recusar</button>
                    </div>}
                    {item.href && item.type !== 'CONVERSATION_REQUEST' && item.type !== 'EVENT_REGISTRATION' && <Link to={item.href} onClick={(evento) => abrirNotificacao(evento, item)}>Ver detalhes</Link>}
                    {item.createdAt && <small>{new Date(item.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small>}
                </article>)}
                {notificacoes.length === 0 && <p className="empty-panel">Você não tem notificações no momento.</p>}
            </div>
            {perfil && <footer className="notification-profile-footer"><Link to="/perfil" onClick={() => definirAberto(false)}>Ver meu perfil</Link></footer>}
        </section>}
    </div>;
}

export function ImagemPerfil({ name: nome, photo: foto, nomeClasse = 'avatar-initials' }) {
    const initials = nome?.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'M';
    return <span className={nomeClasse} role="img" aria-label={foto ? `Foto de perfil de ${nome}` : `Iniciais de ${nome}`}>
        {foto ? <img src={foto} alt="" /> : initials}
    </span>;
}

export function IntroducaoPagina({ eyebrow: textoSuperior, title: titulo, text: texto, action: acao }) {
    return <div className="page-intro"><div><p className="eyebrow">{textoSuperior}</p><h1>{titulo}</h1>{texto && <p className="intro-copy">{texto}</p>}</div>{acao}</div>;
}

export function AvisoInformativo({ children: filhos }) {
    return <aside className="info-notice"><span className="material-symbols-outlined" aria-hidden="true">info</span><p>{filhos}</p></aside>;
}

export function AvisoFlutuante() {
    const { notice, dismissNotice } = usarControladorSite();
    if (!notice) return null;
    return <div className={`toast toast-${notice.tone}`} role="status"><span>{notice.message}</span><button onClick={dismissNotice} aria-label="Dispensar aviso">×</button></div>;
}