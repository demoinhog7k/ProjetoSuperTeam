import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usarControladorSite } from '../../controladores/ControladorSite.jsx';
import { solicitarApi } from '../../modelos/clienteApi.js';
import { solicitarArquivoApi } from '../../modelos/clienteApi.js';
import { IntroducaoPagina } from '../componentes/EstruturaSite.jsx';
import { ListaCategorias } from '../componentes/ListaCategorias.jsx';

const abasAdministrativas = ['Resumo', 'Candidaturas', 'Membros', 'Denúncias', 'Eventos', 'Chat de ajuda'];
const LIMITE_CATEGORIAS_EVENTO = 50;

export function PainelAdministrativo() {
    const {
        repository, decidirCandidatura, moderarDenuncia, definirStatusMembro,
        criarEvento, criarCategoriaEvento, atualizarEvento, removerEvento, definirStatusEvento, decidirInscricaoEvento,
        account: conta, dataVersion, notificar
    } = usarControladorSite();
    const location = useLocation();
    const [aba, definirAba] = useState('Resumo');
    const [consulta, definirConsulta] = useState('');
    const [mensagensAjudaNaoLidas, definirMensagensAjudaNaoLidas] = useState(0);
    const [erroNotificacoesAjuda, definirErroNotificacoesAjuda] = useState('');
    const pendentes = repository.applications.filter((item) => ['SUBMITTED', 'UNDER_REVIEW', 'FORWARDED'].includes(item.status));
    const denunciasAbertas = repository.reports.filter((item) => ['OPEN', 'IN_REVIEW'].includes(item.status));
    const candidaturasVisiveis = useMemo(
        () => pendentes.filter((item) => `${item.name} ${item.email} ${item.protocol}`.toLocaleLowerCase('pt-BR').includes(consulta.toLocaleLowerCase('pt-BR'))),
        [pendentes, consulta, dataVersion]
    );

    useEffect(() => {
        if (conta?.role !== 'ADMIN') return undefined;
        let mounted = true;
        let updating = false;
        const atualizarContagemAjuda = async () => {
            if (updating || document.visibilityState === 'hidden') return;
            updating = true;
            try {
                const resultado = await solicitarApi('/api/admin/support-requests');
                if (mounted) {
                    definirMensagensAjudaNaoLidas(Number(resultado.unreadCount) || 0);
                    definirErroNotificacoesAjuda('');
                }
            } catch (erro) {
                if (mounted) definirErroNotificacoesAjuda(erro.message);
            } finally {
                updating = false;
            }
        };
        atualizarContagemAjuda();
        const timer = window.setInterval(atualizarContagemAjuda, 15000);
        document.addEventListener('visibilitychange', atualizarContagemAjuda);
        return () => {
            mounted = false;
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', atualizarContagemAjuda);
        };
    }, [conta?.id, conta?.role]);

    useEffect(() => {
        const abaDaUrl = new URLSearchParams(location.search).get('aba');
        if (abaDaUrl && abasAdministrativas.includes(abaDaUrl)) definirAba(abaDaUrl);
    }, [location.search]);

    return <main className="admin-layout">
        <aside className="admin-sidebar">
            <p className="eyebrow">GESTÃO DA COMUNIDADE</p>
            <nav aria-label="Navegação administrativa">
                {abasAdministrativas.map((item) => <button className={aba === item ? 'selected' : ''} key={item} onClick={() => definirAba(item)}>
                    <span className="material-symbols-outlined" aria-hidden="true">{item === 'Resumo' ? 'space_dashboard' : item === 'Candidaturas' ? 'person_add' : item === 'Membros' ? 'group' : item === 'Denúncias' ? 'flag' : item === 'Eventos' ? 'event' : 'support_agent'}</span>
                    {item}{item === 'Candidaturas' && <small aria-label={`${pendentes.length} candidaturas pendentes`}>{pendentes.length}</small>}
                    {item === 'Chat de ajuda' && mensagensAjudaNaoLidas > 0 && <small className="admin-unread-count" aria-label={`${mensagensAjudaNaoLidas} mensagens não lidas`} aria-live="polite" aria-atomic="true">{mensagensAjudaNaoLidas > 99 ? '99+' : mensagensAjudaNaoLidas}</small>}
                </button>)}
                <Link to="/admin/blog"><span className="material-symbols-outlined" aria-hidden="true">article</span>Gestão editorial</Link>
            </nav>
            {erroNotificacoesAjuda && <p className="form-error admin-notification-error" role="alert">Não foi possível carregar as notificações do chat de ajuda: {erroNotificacoesAjuda}</p>}
            <div className="admin-privacy-note"><span className="material-symbols-outlined" aria-hidden="true">lock</span><p>Dados sensíveis disponíveis somente para pessoas autorizadas.</p></div>
        </aside>
        <section className="admin-content">
            <IntroducaoPagina
                eyebrow="PAINEL ADMINISTRATIVO"
                title={aba === 'Resumo' ? 'Visão geral' : aba}
                text={aba === 'Resumo' ? 'Acompanhe candidaturas, membros e denúncias.' : 'As alterações são validadas pelo servidor e registradas na auditoria.'}
                action={aba === 'Resumo' ? <Link className="button button-outline" to="/blog">Ver blog</Link> : null}
            />
            {aba === 'Resumo' && <VisaoGeralAdministrativa pending={pendentes.length} reports={denunciasAbertas.length} members={repository.members.length} setTab={definirAba} />}
            {aba === 'Candidaturas' && <PainelCandidaturas
                applications={candidaturasVisiveis}
                total={pendentes.length}
                query={consulta}
                setQuery={definirConsulta}
                decidirCandidatura={decidirCandidatura}
                notificar={notificar}
            />}
            {aba === 'Membros' && <PainelMembros members={repository.members} definirStatusMembro={definirStatusMembro} />}
            {aba === 'Denúncias' && <PainelDenuncias reports={repository.reports} moderarDenuncia={moderarDenuncia} />}
            {aba === 'Eventos' && <PainelEventos
                events={repository.events}
                eventCategories={repository.eventCategories}
                criarEvento={criarEvento}
                criarCategoriaEvento={criarCategoriaEvento}
                atualizarEvento={atualizarEvento}
                removerEvento={removerEvento}
                definirStatusEvento={definirStatusEvento}
                decidirInscricaoEvento={decidirInscricaoEvento}
            />}
            {aba === 'Chat de ajuda' && <PainelChatAjuda />}
        </section>
    </main>;
}

function VisaoGeralAdministrativa({ pending: pendentes, reports: denuncias, members: membros, setTab: definirAba }) {
    return <>
        <div className="admin-stat-grid">
            <CartaoEstatisticas icon="person_add" label="Candidaturas abertas" value={pendentes} tone="blue" />
            <CartaoEstatisticas icon="description" label="Laudos em análise" value={pendentes} tone="amber" />
            <CartaoEstatisticas icon="group" label="Membros" value={membros} tone="green" />
            <CartaoEstatisticas icon="flag" label="Denúncias abertas" value={denuncias} tone="rose" />
        </div>
        <div className="admin-overview-grid">
            <section className="panel"><div className="section-heading"><div><h2>Itens que precisam de atenção</h2><p>Contagens atualizadas a partir do banco de dados.</p></div></div>
                <ul className="activity-list">
                    <li><span className="activity-mark amber" /><div><strong>{pendentes} candidaturas</strong><p>Solicitações aguardando a equipe.</p></div><button onClick={() => definirAba('Candidaturas')}>Revisar</button></li>
                    <li><span className="activity-mark rose" /><div><strong>{denuncias} denúncias abertas</strong><p>Itens aguardando moderação.</p></div><button onClick={() => definirAba('Denúncias')}>Analisar</button></li>
                </ul>
            </section>
            <section className="panel admin-shortcuts"><h2>Acesso rápido</h2>
                <button onClick={() => definirAba('Candidaturas')}><span className="material-symbols-outlined" aria-hidden="true">person_search</span><span><strong>Revisar candidaturas</strong><small>{pendentes} aguardando</small></span><span>→</span></button>
                <button onClick={() => definirAba('Candidaturas')}><span className="material-symbols-outlined" aria-hidden="true">description</span><span><strong>Ver laudos pendentes</strong><small>Acesso restrito à fila</small></span><span>→</span></button>
                <Link to="/admin/blog"><span className="material-symbols-outlined" aria-hidden="true">edit_note</span><span><strong>Gerenciar conteúdo</strong><small>Artigos e comentários</small></span><span>→</span></Link>
            </section>
        </div>
    </>;
}

function CartaoEstatisticas({ icon: icone, label: rotulo, value: valor, tone: tom }) {
    return <article className="admin-stat-card"><span className={`stat-icon ${tom} material-symbols-outlined`}>{icone}</span><div><p>{rotulo}</p><strong>{String(valor).padStart(2, '0')}</strong></div></article>;
}

function SeloStatus({ status: situacao }) {
    const labels = {
        SUBMITTED: 'Recebida', UNDER_REVIEW: 'Em análise', FORWARDED: 'Encaminhada',
        APPROVED: 'Aprovada', REJECTED: 'Recusada', OPEN: 'Aberta', IN_REVIEW: 'Em análise',
        UPLOADED: 'Recebido', DELETED: 'Descartado', RESOLVED: 'Resolvida',
        DISMISSED: 'Encerrada sem ação', ACTIVE: 'Ativa', SUSPENDED: 'Suspensa', ENDED: 'Encerrada'
    };
    return <span className={`status-pill status-${situacao.toLowerCase()}`}>{labels[situacao] || situacao}</span>;
}

function PainelCandidaturas({ applications: candidaturas, total, query: consulta, setQuery: definirConsulta, decidirCandidatura, notificar }) {
    const [documentApplication, setDocumentApplication] = useState(null);
    const [decisionId, setDecisionId] = useState(null);
    const [pendingDecision, setPendingDecision] = useState('REJECTED');
    const [decisionReason, setDecisionReason] = useState('');

    const decide = async (identificador, decisao, justificativa = '') => {
        const resultado = await decidirCandidatura(identificador, decisao, justificativa);
        if (resultado) {
            setDecisionId(null);
            setDecisionReason('');
            if (documentApplication?.id === identificador) setDocumentApplication(null);
        }
    };

    return <section className="panel admin-queue-panel">
        <div className="section-heading"><div><h2>Fila de análise</h2><p>O acesso de membro permanece bloqueado até a aprovação.</p></div><strong>{total} solicitações</strong></div>
        <label className="search-field"><span className="material-symbols-outlined" aria-hidden="true">search</span><input value={consulta} onChange={(evento) => definirConsulta(evento.target.value)} placeholder="Buscar nome, e-mail ou protocolo" /></label>
        <div className="admin-application-list">{candidaturas.map((item) => <article className="admin-application-card" key={item.id}>
            <header className="admin-application-header"><div><h3>{item.name}</h3><p>{item.email}</p></div><SeloStatus status={item.status} /></header>
            <div className="admin-application-details">
                <div><span>Protocolo</span><strong>{item.protocol}</strong></div>
                <div><span>Nível de suporte</span><strong>{rotuloNivelSuporte(item.supportLevel)}</strong></div>
                <div><span>Enviada em</span><strong>{new Date(item.submittedAt).toLocaleDateString('pt-BR')}</strong></div>
                <div><span>Documento</span>{item.documentStatus === 'UPLOADED'
                    ? <button className="document-open-button" onClick={() => setDocumentApplication(item)}><span className="material-symbols-outlined" aria-hidden="true">visibility</span>Abrir laudo</button>
                    : <strong className="document-unavailable">Arquivo removido</strong>}</div>
            </div>
            {decisionId === item.id && <div className="application-rejection">
                <label className="field"><span>Motivo da {pendingDecision === 'APPROVED' ? 'aprovação' : 'recusa'} (mínimo 5 caracteres)</span><textarea rows="2" value={decisionReason} onChange={(evento) => setDecisionReason(evento.target.value)} maxLength="1000" /></label>
                <button className={pendingDecision === 'APPROVED' ? 'button' : 'button danger-action'} onClick={() => {
                    if (decisionReason.trim().length < 5) {
                        notificar('Registre o motivo da decisão com pelo menos 5 caracteres.', 'warning');
                        return;
                    }
                    decide(item.id, pendingDecision, decisionReason);
                }}>{pendingDecision === 'APPROVED' ? 'Confirmar aprovação' : 'Confirmar recusa'}</button>
                <button className="button button-outline" onClick={() => { setDecisionId(null); setDecisionReason(''); }}>Cancelar</button>
            </div>}
            {decisionId !== item.id && <div className="application-actions">
                <button disabled={item.status === 'UNDER_REVIEW'} onClick={() => decide(item.id, 'UNDER_REVIEW')}>Em análise</button>
                <button disabled={item.status === 'FORWARDED'} onClick={() => decide(item.id, 'FORWARDED')}>Encaminhar</button>
                <button className="approve" onClick={() => { setPendingDecision('APPROVED'); setDecisionId(item.id); setDecisionReason(''); }}>Aprovar</button>
                <button className="reject" onClick={() => { setPendingDecision('REJECTED'); setDecisionId(item.id); setDecisionReason(''); }}>Recusar</button>
            </div>}
        </article>)}</div>
        {candidaturas.length === 0 && <p className="empty-panel">{consulta ? 'Nenhuma candidatura corresponde à busca.' : 'Nenhuma candidatura aguardando análise.'}</p>}
        {documentApplication && <ModalLaudoCandidatura application={documentApplication} onClose={() => setDocumentApplication(null)} />}
    </section>;
}

function ModalLaudoCandidatura({ application: candidatura, onClose }) {
    const [preview, setPreview] = useState(null);
    const [erro, definirErro] = useState('');
    const [loading, definirCarregamento] = useState(true);

    useEffect(() => {
        let active = true;
        let objectUrl;
        solicitarArquivoApi(`/api/admin/applications/${candidatura.id}/document`)
            .then(({ blob, contentType }) => {
                if (!['application/pdf', 'image/jpeg', 'image/png'].includes(contentType.split(';')[0].trim())) {
                    throw new Error('O tipo de arquivo recebido não pode ser exibido.');
                }
                objectUrl = URL.createObjectURL(blob);
                if (active) setPreview({ url: objectUrl, contentType: contentType.split(';')[0].trim() });
                else URL.revokeObjectURL(objectUrl);
            })
            .catch((requestError) => {
                if (active) definirErro(requestError.message);
            })
            .finally(() => {
                if (active) definirCarregamento(false);
            });
        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [candidatura.id]);

    useEffect(() => {
        const aoPressionarTecla = (evento) => {
            if (evento.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', aoPressionarTecla);
        return () => window.removeEventListener('keydown', aoPressionarTecla);
    }, [onClose]);

    return <div className="document-modal-backdrop" onMouseDown={(evento) => evento.target === evento.currentTarget && onClose()}>
        <section className="document-modal" role="dialog" aria-modal="true" aria-labelledby="document-modal-title">
            <header className="document-modal-header"><div><p className="eyebrow">LAUDO DA CANDIDATURA · {candidatura.protocol}</p><h2 id="document-modal-title">{candidatura.name}</h2><p>{candidatura.email}</p></div><button className="icon-button" aria-label="Fechar visualização do laudo" onClick={onClose}>×</button></header>
            <div className="document-preview" aria-live="polite">
                {loading && <p>Carregando documento...</p>}
                {erro && <p className="form-error" role="alert">{erro}</p>}
                {preview?.contentType === 'application/pdf' && <iframe title={`Laudo de ${candidatura.name}`} src={preview.url} />}
                {preview?.contentType.startsWith('image/') && <img src={preview.url} alt={`Laudo enviado por ${candidatura.name}`} />}
            </div>
        </section>
    </div>;
}

function PainelMembros({ members: membros, definirStatusMembro }) {
    const [consulta, definirConsulta] = useState('');
    const filtrados = membros.filter((membro) => `${membro.name} ${membro.email} ${membro.city}`.toLocaleLowerCase('pt-BR').includes(consulta.toLocaleLowerCase('pt-BR')));
    return <section className="panel">
        <div className="section-heading"><div><h2>Membros</h2><p>Gerencie o acesso das contas aprovadas.</p></div></div>
        <label className="search-field"><span className="material-symbols-outlined" aria-hidden="true">search</span><input value={consulta} onChange={(evento) => definirConsulta(evento.target.value)} placeholder="Buscar membro" /></label>
        <div className="admin-member-list">{filtrados.map((item) => <article className="admin-member-card" key={item.id}>
            <header className="admin-member-header"><div className="admin-member-avatar" aria-hidden="true">{item.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</div><div className="admin-member-identity"><strong>{item.name}</strong><small>{item.email}</small></div><SeloStatus status={item.status} /></header>
            <div className="admin-member-details"><div><span>Localização</span><strong>{item.city || 'Não informada'}</strong></div><div><span>Membro desde</span><strong>{item.joined || 'Data não informada'}</strong></div></div>
            <div className="admin-member-actions">
                {item.status !== 'ACTIVE' && <button onClick={() => definirStatusMembro(item.id, 'ACTIVE')}>Reativar</button>}
                <button disabled={item.status === 'SUSPENDED'} onClick={() => definirStatusMembro(item.id, 'SUSPENDED')}>Suspender</button>
                <button className="reject" disabled={item.status === 'ENDED'} onClick={() => definirStatusMembro(item.id, 'ENDED')}>Encerrar</button>
            </div>
        </article>)}</div>
        {filtrados.length === 0 && <p className="empty-panel">{consulta ? 'Nenhum membro corresponde à busca.' : 'Nenhum membro cadastrado.'}</p>}
    </section>;
}

function PainelDenuncias({ reports: denuncias, moderarDenuncia }) {
    const [openReport, setOpenReport] = useState(null);
    const open = denuncias.filter((item) => ['OPEN', 'IN_REVIEW'].includes(item.status));
    return <section className="panel">
        <div className="sensitive-banner"><span className="material-symbols-outlined" aria-hidden="true">shield</span><p>Preserve a identidade de quem denunciou. As decisões são registradas na auditoria.</p></div>
        {open.length === 0 && <p className="empty-panel">Não há denúncias aguardando análise.</p>}
        <div className="report-list">{open.map((item) => <article className="report-item" key={item.id}>
            <div><SeloStatus status={item.status} /><small>{new Date(item.received).toLocaleString('pt-BR')}</small></div>
            <h2>{item.target}</h2><p>Motivo informado: {item.reason}</p>
            {item.targetAuthor && <p className="reported-author">Responsável pelo item: <strong>{item.targetAuthor}</strong></p>}
            <section className="reported-content">
                <strong>Conteúdo denunciado</strong>
                {item.reportedContent
                    ? <div className="rich-text-output" dangerouslySetInnerHTML={{ __html: item.reportedContent }} />
                    : <p>Este item não possui texto para exibição ou já não está disponível.</p>}
                {item.evidenceUrl && <img className="report-evidence" src={item.evidenceUrl} alt="Foto comprobatória enviada junto à denúncia" />}
            </section>
            <div className="report-actions">
                {item.targetHref && <Link className="button button-outline" to={item.targetHref}>Onde foi?</Link>}
                <button className="button button-outline" aria-expanded={openReport === item.id} onClick={() => setOpenReport(openReport === item.id ? null : item.id)}>{openReport === item.id ? 'Ocultar detalhes do relato' : 'Ver detalhes do relato'}</button>
                <button className="button button-outline" onClick={() => moderarDenuncia(item.id, 'DISMISSED')}>Encerrar sem ação</button>
                <button className="button" onClick={() => moderarDenuncia(item.id, 'HIDDEN')}>{item.targetType === 'ACCOUNT' ? 'Suspender conta' : 'Ocultar conteúdo'}</button>
                <button className="button danger-action" onClick={() => moderarDenuncia(item.id, 'REMOVED')}>{item.targetType === 'ACCOUNT' ? 'Encerrar conta' : 'Remover conteúdo'}</button>
            </div>
            {openReport === item.id && <div className="report-context"><strong>Detalhes adicionais de quem denunciou</strong><p>{item.context || 'Nenhum detalhe adicional foi informado.'}</p></div>}
        </article>)}</div>
    </section>;
}

function PainelEventos({ events: eventos, eventCategories: categoriasEvento = [], criarEvento, criarCategoriaEvento, atualizarEvento, removerEvento, definirStatusEvento, decidirInscricaoEvento }) {
    const [idSelecionado, setSelectedId] = useState('');
    const [consultaEventos, setConsultaEventos] = useState('');
    const [limiteEventos, setLimiteEventos] = useState(8);
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('');
    const [novaCategoriaEvento, setNovaCategoriaEvento] = useState('');
    const [erroCategoriaEvento, setErroCategoriaEvento] = useState('');
    const [address, setAddress] = useState({ postalCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '' });
    const [modalidade, setModalidade] = useState('PRESENCIAL');
    const [addressError, setAddressError] = useState('');
    const [lookingUpCep, setLookingUpCep] = useState(false);
    const selecionado = eventos.find((evento) => String(evento.id) === idSelecionado);
    const eventosFiltrados = eventos.filter((evento) => `${evento.title} ${evento.categoryId} ${evento.description} ${evento.location} ${evento.status}`
        .toLocaleLowerCase('pt-BR')
        .includes(consultaEventos.trim().toLocaleLowerCase('pt-BR')));
    const eventosVisiveis = eventosFiltrados.slice(0, limiteEventos);
    if (selecionado && !eventosVisiveis.some((evento) => String(evento.id) === idSelecionado)) {
        if (eventosVisiveis.length >= limiteEventos) eventosVisiveis.pop();
        eventosVisiveis.unshift(selecionado);
    }

    useEffect(() => {
        setAddress(selecionado?.address || { postalCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '' });
        setModalidade(selecionado?.modality || 'PRESENCIAL');
        setCategoriaSelecionada(selecionado?.categoryId || '');
        setAddressError('');
    }, [idSelecionado]);

    const buscarCep = async () => {
        const postalCode = address.postalCode.replace(/\D/g, '');
        if (!/^\d{8}$/.test(postalCode)) {
            setAddressError('Digite um CEP com 8 números.');
            return;
        }
        setLookingUpCep(true);
        setAddressError('');
        try {
            const respostaHttp = await fetch(`https://viacep.com.br/ws/${postalCode}/json/`, {
                headers: { Accept: 'application/json' },
                signal: AbortSignal.timeout(8000)
            });
            if (!respostaHttp.ok) throw new Error(`O serviço de CEP respondeu com HTTP ${respostaHttp.status}.`);
            const resultado = await respostaHttp.json();
            if (resultado.erro) throw new Error('O CEP não foi encontrado.');
            setAddress((current) => ({
                ...current,
                postalCode,
                street: resultado.logradouro || current.street,
                neighborhood: resultado.bairro || current.neighborhood,
                city: resultado.localidade || current.city,
                state: resultado.uf || current.state
            }));
        } catch (erro) {
            setAddressError(erro.message);
        } finally {
            setLookingUpCep(false);
        }
    };

    const aoEnviar = async (evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        const changes = {
            title: dados.get('title').trim(),
            categoryId: `${dados.get('categoryId') || ''}`.trim(),
            description: dados.get('description').trim(),
            startsAt: dados.get('startsAt'),
            modality: modalidade,
            requiresApproval: dados.get('requiresApproval') === 'on',
            accessLink: dados.get('accessLink').trim(),
            ...address,
        };
        const resultado = selecionado
            ? await atualizarEvento(selecionado.id, changes)
            : await criarEvento(changes);
        if (resultado && !selecionado) setSelectedId(String(resultado.id));
    };

    const adicionarCategoriaEvento = async (evento) => {
        evento.preventDefault();
        const nome = novaCategoriaEvento.trim();
        if (categoriasEvento.length >= LIMITE_CATEGORIAS_EVENTO) {
            setErroCategoriaEvento(`O limite de ${LIMITE_CATEGORIAS_EVENTO} categorias de eventos foi atingido.`);
            return;
        }
        if (nome.length < 2) {
            setErroCategoriaEvento('A categoria deve ter pelo menos 2 caracteres.');
            return;
        }
        const resultado = await criarCategoriaEvento(nome);
        if (resultado?.name) {
            setNovaCategoriaEvento('');
            setErroCategoriaEvento('');
        }
    };

    return <section className="panel">
        <div className="section-heading"><div><h2>Eventos e encontros</h2><p>Somente administradores cadastram e gerenciam encontros. Membros recebem um aviso quando há evento novo.</p></div><button className="button button-small" type="button" onClick={() => setSelectedId('')}>Criar novo evento</button></div>
        <section className="category-management event-category-management">
            <div className="section-heading"><div><h3>Categorias de eventos</h3><p>{categoriasEvento.length} de {LIMITE_CATEGORIAS_EVENTO} categorias. Pesquise e navegue pela lista.</p></div></div>
            <form className="category-add-form" onSubmit={adicionarCategoriaEvento}>
                <label className="field"><span>Nova categoria</span><input value={novaCategoriaEvento} onChange={(evento) => { setNovaCategoriaEvento(evento.target.value); setErroCategoriaEvento(''); }} maxLength="80" required disabled={categoriasEvento.length >= LIMITE_CATEGORIAS_EVENTO} placeholder="Ex.: Palestras e oficinas" /></label>
                <button className="button" type="submit" disabled={categoriasEvento.length >= LIMITE_CATEGORIAS_EVENTO}>Criar categoria</button>
            </form>
            {erroCategoriaEvento && <p className="form-error" role="alert">{erroCategoriaEvento}</p>}
            {categoriasEvento.length >= LIMITE_CATEGORIAS_EVENTO && <p className="form-hint">Limite de {LIMITE_CATEGORIAS_EVENTO} categorias atingido.</p>}
            <ListaCategorias classe="category-carousel-readonly" itens={categoriasEvento} rotulo="Categorias de eventos" somenteLeitura />
        </section>
        <label className="search-field event-search"><span className="material-symbols-outlined" aria-hidden="true">search</span><input type="search" aria-label="Pesquisar eventos cadastrados" placeholder="Pesquisar por título, local ou situação" value={consultaEventos} onChange={(evento) => { setConsultaEventos(evento.target.value); setLimiteEventos(8); }} /></label>
        <label className="field"><span>Editar evento existente · {eventosFiltrados.length} encontrados</span><select value={idSelecionado} onChange={(evento) => setSelectedId(evento.target.value)}><option value="">Criar novo evento</option>{eventosVisiveis.map((item) => <option key={item.id} value={item.id}>{item.title} — {item.status === 'PUBLISHED' ? 'Agendado' : item.status === 'COMPLETED' ? 'Realizado' : 'Cancelado'}</option>)}</select></label>
        {eventosFiltrados.length > limiteEventos && <button className="category-show-more" type="button" onClick={() => setLimiteEventos((atual) => atual + 8)}>Mostrar mais eventos ({eventosFiltrados.length - limiteEventos})</button>}
        {eventos.length > 0 && eventosFiltrados.length === 0 && <p className="empty-panel">Nenhum evento corresponde à busca.</p>}
        <form className="content-form" key={selecionado?.id || 'new-event'} onSubmit={aoEnviar}>
            <label className="field"><span>Título *</span><input name="title" required maxLength="200" defaultValue={selecionado?.title || ''} /></label>
            <label className="field"><span>Categoria *</span><input name="categoryId" list="event-category-options" value={categoriaSelecionada || categoriasEvento[0] || ''} onChange={(evento) => setCategoriaSelecionada(evento.target.value)} required placeholder="Pesquise ou selecione uma categoria" /><datalist id="event-category-options">{categoriasEvento.map((item) => <option key={item} value={item} />)}</datalist></label>
            <label className="field"><span>Descrição *</span><textarea name="description" rows="4" required maxLength="10000" defaultValue={selecionado?.description || ''} /></label>
            <label className="field"><span>Data e hora *</span><input className="event-datetime-input" name="startsAt" type="datetime-local" required defaultValue={selecionado ? dataHoraEventoParaCampo(selecionado.startsAt) : ''} onClick={(evento) => { if (typeof evento.currentTarget.showPicker === 'function') evento.currentTarget.showPicker(); }} /></label>
            <label className="field"><span>Formato *</span><select name="modality" value={modalidade} onChange={(evento) => setModalidade(evento.target.value)}><option value="PRESENCIAL">Presencial</option><option value="ONLINE">Online</option><option value="HIBRIDO">Híbrido</option></select></label>
            {modalidade !== 'ONLINE' && <>
                <div className="cep-lookup-row"><label className="field"><span>CEP *</span><input value={address.postalCode} onChange={(evento) => setAddress((current) => ({ ...current, postalCode: evento.target.value }))} inputMode="numeric" maxLength="9" placeholder="00000-000" required /></label><button className="button button-outline" type="button" onClick={buscarCep} disabled={lookingUpCep}>{lookingUpCep ? 'Buscando...' : 'Buscar endereço pelo CEP'}</button></div>
                <label className="field"><span>Logradouro *</span><input value={address.street} onChange={(evento) => setAddress((current) => ({ ...current, street: evento.target.value }))} required maxLength="150" /></label>
                <div className="form-grid"><label className="field"><span>Número *</span><input value={address.number} onChange={(evento) => setAddress((current) => ({ ...current, number: evento.target.value }))} required maxLength="20" /></label><label className="field"><span>Complemento</span><input value={address.complement} onChange={(evento) => setAddress((current) => ({ ...current, complement: evento.target.value }))} maxLength="80" /></label></div>
                <label className="field"><span>Bairro</span><input value={address.neighborhood} onChange={(evento) => setAddress((current) => ({ ...current, neighborhood: evento.target.value }))} maxLength="100" /></label>
                <div className="form-grid"><label className="field"><span>Cidade *</span><input value={address.city} onChange={(evento) => setAddress((current) => ({ ...current, city: evento.target.value }))} required maxLength="100" /></label><label className="field"><span>UF *</span><input value={address.state} onChange={(evento) => setAddress((current) => ({ ...current, state: evento.target.value.toUpperCase().slice(0, 2) }))} required maxLength="2" /></label></div>
                {addressError && <p className="form-error" role="alert">{addressError}</p>}
            </>}
            <label className="field"><span>{modalidade === 'PRESENCIAL' ? 'Link da gravação (opcional)' : 'Link de acesso *'}</span><input name="accessLink" type="url" maxLength="500" required={modalidade !== 'PRESENCIAL'} defaultValue={selecionado?.accessLink || selecionado?.recordingUrl || ''} placeholder="https://" /></label>
            <label className="event-approval-option"><input name="requiresApproval" type="checkbox" defaultChecked={selecionado?.requiresApproval || false} /><span><strong>Exigir aprovação do administrador</strong><small>Sem esta opção, a inscrição do membro será confirmada automaticamente.</small></span></label>
            <button className="button" type="submit">{selecionado ? 'Salvar alterações' : 'Criar evento'}</button>
        </form>
        {selecionado && <section className="event-registrations">
            <h3>Solicitações de participação</h3>
            {selecionado.registrations.filter((item) => item.status === 'PENDING').map((item) => <article key={item.id}>
                <div><strong>{item.name}</strong><small>{item.email}</small></div>
                <div className="decision-actions"><button onClick={() => decidirInscricaoEvento(selecionado.id, item.id, 'APPROVED')}>Aprovar</button><button className="reject" onClick={() => decidirInscricaoEvento(selecionado.id, item.id, 'REJECTED')}>Recusar</button></div>
            </article>)}
            {selecionado.registrations.every((item) => item.status !== 'PENDING') && <p>Nenhuma solicitação aguardando aprovação.</p>}
        </section>}
        {selecionado && <div className="decision-actions event-status-actions">
            {selecionado.status !== 'PUBLISHED' && <button onClick={() => definirStatusEvento(selecionado.id, 'SCHEDULED')}>Agendar novamente</button>}
            {selecionado.status === 'PUBLISHED' && <button onClick={() => definirStatusEvento(selecionado.id, 'COMPLETED')}>Marcar como realizado</button>}
            {selecionado.status === 'PUBLISHED' && <button className="reject" onClick={() => definirStatusEvento(selecionado.id, 'CANCELLED')}>Cancelar evento</button>}
            <button className="reject" type="button" onClick={async () => { if (!window.confirm(`Excluir o evento "${selecionado.title}" e suas inscrições e notificações?`)) return; if (await removerEvento(selecionado.id)) setSelectedId(''); }}>Excluir evento</button>
        </div>}
        {eventos.length === 0 && <p className="empty-panel">Nenhum evento cadastrado.</p>}
    </section>;
}

function PainelChatAjuda() {
    const [tickets, setTickets] = useState([]);
    const [ticketId, setTicketId] = useState(null);
    const [ticket, setTicket] = useState(null);
    const [resposta, setResposta] = useState('');
    const [mensagemEditando, setMensagemEditando] = useState(null);
    const [textoEdicao, setTextoEdicao] = useState('');
    const [erro, setErro] = useState('');
    const [erroAtualizacao, setErroAtualizacao] = useState('');
    const [carregando, setCarregando] = useState(false);
    const mensagensRef = useRef(null);
    const ticketAnteriorRef = useRef(null);
    const pertoDoFimRef = useRef(true);
    const ticketsRef = useRef(tickets);
    ticketsRef.current = tickets;

    useEffect(() => {
        const lista = mensagensRef.current;
        if (!lista || !ticket) return;
        if (ticketAnteriorRef.current !== ticket.id || pertoDoFimRef.current) {
            lista.scrollTop = lista.scrollHeight;
        }
        ticketAnteriorRef.current = ticket.id;
    }, [ticket?.id, ticket?.messages.length]);

    const carregarTickets = useCallback(async () => {
        const resultado = await solicitarApi('/api/admin/support-requests');
        setTickets(resultado.requests || []);
    }, []);

    useEffect(() => {
        let mounted = true;
        let updating = false;
        const atualizar = async () => {
            if (updating || document.visibilityState === 'hidden') return;
            updating = true;
            try {
                const resultado = await solicitarApi('/api/admin/support-requests');
                if (mounted) setTickets(resultado.requests || []);
                if (mounted) setErroAtualizacao('');
                if (!ticketId) return;
                const conversa = await solicitarApi(`/api/admin/support-requests/${ticketId}`);
                if (!mounted) return;
                setTicket(conversa.request);
                if (ticketsRef.current.find((item) => item.id === ticketId)?.unreadCount > 0) {
                    await solicitarApi(`/api/admin/support-requests/${ticketId}/read`, { method: 'POST', body: {} });
                }
            } catch (requestError) {
                if (mounted) setErroAtualizacao(requestError.message);
            } finally {
                updating = false;
            }
        };
        atualizar();
        const timer = window.setInterval(atualizar, 5000);
        document.addEventListener('visibilitychange', atualizar);
        return () => {
            mounted = false;
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', atualizar);
        };
    }, [ticketId]);

    const abrirTicket = async (id) => {
        setTicketId(id);
        setErro('');
        try {
            const resultado = await solicitarApi(`/api/admin/support-requests/${id}`);
            setTicket(resultado.request);
            setMensagemEditando(null);
            setTextoEdicao('');
            await solicitarApi(`/api/admin/support-requests/${id}/read`, { method: 'POST', body: {} });
            await carregarTickets();
        } catch (requestError) {
            setErro(requestError.message);
        }
    };

    const enviarResposta = async (evento) => {
        evento.preventDefault();
        if (!ticketId) return;
        setCarregando(true);
        setErro('');
        try {
            await solicitarApi(`/api/admin/support-requests/${ticketId}/messages`, { method: 'POST', body: { message: resposta } });
            setResposta('');
            await abrirTicket(ticketId);
            await carregarTickets();
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    const atualizarStatus = async () => {
        if (!ticket) return;
        const status = ticket.status === 'FINALIZADA' ? 'ABERTA' : 'FINALIZADA';
        setCarregando(true);
        setErro('');
        try {
            await solicitarApi(`/api/admin/support-requests/${ticket.id}/status`, { method: 'PATCH', body: { status } });
            await abrirTicket(ticket.id);
            await carregarTickets();
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    const excluirTicket = async () => {
        if (!ticket || !window.confirm(`Excluir a conversa "${ticket.subject}" e todas as mensagens?`)) return;
        setCarregando(true);
        setErro('');
        try {
            await solicitarApi(`/api/admin/support-requests/${ticket.id}`, { method: 'DELETE' });
            setTicket(null);
            setTicketId(null);
            await carregarTickets();
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    const salvarEdicao = async (evento, item) => {
        evento.preventDefault();
        if (!ticket) return;
        setCarregando(true);
        setErro('');
        try {
            await solicitarApi(`/api/admin/support-requests/${ticket.id}/messages/${item.id}`, {
                method: 'PATCH',
                body: { message: textoEdicao }
            });
            await abrirTicket(ticket.id);
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    const excluirMensagem = async (item) => {
        if (!ticket || !window.confirm('Apagar esta mensagem da equipe?')) return;
        setCarregando(true);
        setErro('');
        try {
            await solicitarApi(`/api/admin/support-requests/${ticket.id}/messages/${item.id}`, { method: 'DELETE' });
            await abrirTicket(ticket.id);
        } catch (requestError) {
            setErro(requestError.message);
        } finally {
            setCarregando(false);
        }
    };

    return <section className="panel support-admin-panel">
        <div className="section-heading"><div><h2>Chat de ajuda</h2><p>Solicitações de pessoas que confirmaram o e-mail. As conversas são atualizadas automaticamente.</p></div></div>
        {erro && <p className="form-error" role="alert">{erro}</p>}
        {erroAtualizacao && <p className="form-error" role="alert">Falha ao atualizar o chat: {erroAtualizacao}</p>}
        <div className="support-admin-grid">
            <div className="support-ticket-list">{tickets.map((item) => <button className={ticketId === item.id ? 'selected' : ''} type="button" aria-pressed={ticketId === item.id} key={item.id} onClick={() => abrirTicket(item.id)}><strong>{item.subject}{item.unreadCount > 0 && <span className="support-unread-badge" aria-label={`${item.unreadCount} mensagens não lidas`}>{item.unreadCount}</span>}</strong><span>{item.name} · {item.email}</span><small>{new Date(item.updatedAt).toLocaleString('pt-BR')} · {item.status === 'FINALIZADA' ? 'Finalizada' : 'Aberta'}</small></button>)}{tickets.length === 0 && <p className="empty-panel">Nenhuma solicitação de ajuda.</p>}</div>
            {ticket ? <div className="support-chat">
                <header className="support-chat-header"><strong>{ticket.name}</strong><span>{ticket.email}</span><p>{ticket.subject}</p><div className="support-chat-controls"><span className={`status-pill ${ticket.status === 'FINALIZADA' ? 'status-closed' : ''}`}>{ticket.status === 'FINALIZADA' ? 'Finalizada' : 'Aberta'}</span><button className="button button-outline" type="button" onClick={atualizarStatus} disabled={carregando}>{ticket.status === 'FINALIZADA' ? 'Reabrir conversa' : 'Finalizar conversa'}</button><button className="text-button danger-text" type="button" onClick={excluirTicket} disabled={carregando}>Excluir conversa</button></div></header>
                <div className="support-message-list" ref={mensagensRef} onScroll={(evento) => {
                    const lista = evento.currentTarget;
                    pertoDoFimRef.current = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 120;
                }} aria-live="polite">{ticket.messages.map((item) => <article className={`support-message ${item.sender === 'ADMIN' ? 'admin' : item.sender === 'SISTEMA' ? 'system' : ''}`} key={item.id}><strong>{item.sender === 'ADMIN' ? 'Equipe Super TEAM' : item.sender === 'SISTEMA' ? 'Aviso do sistema' : ticket.name}</strong>{mensagemEditando === item.id ? <form className="message-edit-form" onSubmit={(evento) => salvarEdicao(evento, item)}><textarea value={textoEdicao} onChange={(evento) => setTextoEdicao(evento.target.value)} rows="3" maxLength="3000" required aria-label="Editar resposta da equipe" /><div className="message-actions"><button className="text-button" type="button" onClick={() => { setMensagemEditando(null); setTextoEdicao(''); }}>Cancelar</button><button className="text-button" type="submit" disabled={carregando}>Salvar</button></div></form> : <><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString('pt-BR')}</small>{item.sender === 'ADMIN' && <div className="message-actions"><button className="text-button" type="button" onClick={() => { setMensagemEditando(item.id); setTextoEdicao(item.message); }}>Editar</button><button className="text-button danger-text" type="button" onClick={() => excluirMensagem(item)}>Apagar</button></div>}</>}</article>)}</div>
                {ticket.status === 'FINALIZADA' ? <p className="empty-panel">Esta conversa está finalizada. Reabra para enviar uma resposta.</p> : <form className="form-stack" onSubmit={enviarResposta}><label className="field"><span>Responder</span><textarea rows="3" maxLength="3000" required value={resposta} onChange={(evento) => setResposta(evento.target.value)} /></label><button className="button" type="submit" disabled={carregando}>{carregando ? 'Enviando...' : 'Enviar resposta'}</button></form>}
            </div> : <p className="empty-panel">Selecione uma conversa para visualizar as mensagens.</p>}
        </div>
    </section>;
}

function dataHoraEventoParaCampo(valor) {
    const date = new Date(valor);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).format(date).replace(' ', 'T');
}

function rotuloNivelSuporte(valor) {
    return valor === 'LEVEL_1' ? 'Nível 1'
        : valor === 'LEVEL_2' ? 'Nível 2'
            : valor === 'LEVEL_3' ? 'Nível 3' : 'Em investigação / não informado';
}
