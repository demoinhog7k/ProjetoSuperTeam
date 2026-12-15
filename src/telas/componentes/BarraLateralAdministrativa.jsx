import { Link } from 'react-router-dom';

export const abasAdministrativas = ['Resumo', 'Candidaturas', 'Membros', 'Relatórios', 'Denúncias', 'Eventos', 'Chat de ajuda'];
const ordemLateral = ['Resumo', 'Candidaturas', 'Membros', 'Relatórios', 'Denúncias', 'Eventos', 'Gestão editorial', 'Comunidade', 'Chat de ajuda'];

export function BarraLateralAdministrativa({
    modo = 'painel',
    abaAtiva,
    aoSelecionarAba,
    pendentes = 0,
    mensagensAjudaNaoLidas = 0,
    erroNotificacoesAjuda = ''
}) {
    const renderIcone = (item) => item === 'Relatórios'
        ? <IconeRelatorios />
        : <span className="material-symbols-outlined" aria-hidden="true">{item === 'Resumo' ? 'space_dashboard' : item === 'Candidaturas' ? 'person_add' : item === 'Membros' ? 'group' : item === 'Denúncias' ? 'flag' : item === 'Eventos' ? 'event' : item === 'Comunidade' ? 'forum' : 'support_agent'}</span>;
    const caminhoDaAba = (item) => item === 'Resumo'
        ? '/admin'
        : `/admin?aba=${encodeURIComponent(item)}`;

    return <aside className="admin-sidebar">
        <p className="eyebrow">GESTÃO DA COMUNIDADE</p>
        <nav aria-label="Navegação administrativa">
            {ordemLateral.map((item) => item === 'Gestão editorial'
                ? <Link className={modo === 'editorial' ? 'selected' : ''} to="/admin/blog" key={item}>
                    <span className="material-symbols-outlined" aria-hidden="true">article</span>Gestão editorial
                </Link>
                : item === 'Comunidade'
                    ? <Link className={modo === 'comunidade' ? 'selected' : ''} to="/comunidade" key={item}>
                        {renderIcone(item)}Comunidade
                    </Link>
                : modo === 'painel'
                    ? <button className={abaAtiva === item ? 'selected' : ''} key={item} onClick={() => aoSelecionarAba(item)}>
                    {renderIcone(item)}
                    {item}{item === 'Candidaturas' && <small aria-label={`${pendentes} candidaturas pendentes`}>{pendentes}</small>}
                    {item === 'Chat de ajuda' && mensagensAjudaNaoLidas > 0 && <small className="admin-unread-count" aria-label={`${mensagensAjudaNaoLidas} mensagens não lidas`} aria-live="polite" aria-atomic="true">{mensagensAjudaNaoLidas > 99 ? '99+' : mensagensAjudaNaoLidas}</small>}
                </button>
                : <Link to={caminhoDaAba(item)} key={item}>
                    {renderIcone(item)}
                    {item}
                </Link>)}
        </nav>
        {erroNotificacoesAjuda && <p className="form-error admin-notification-error" role="alert">Não foi possível carregar as notificações do chat de ajuda: {erroNotificacoesAjuda}</p>}
        <div className="admin-privacy-note"><span className="material-symbols-outlined" aria-hidden="true">lock</span><p>Dados sensíveis disponíveis somente para pessoas autorizadas.</p></div>
    </aside>;
}

function IconeRelatorios() {
    return <svg className="admin-inline-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20V10h4v10H4Zm6 0V4h4v16h-4Zm6 0v-7h4v7h-4Z" />
    </svg>;
}
