import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usarControladorSite } from '../../controladores/ControladorSite.jsx';
import { solicitarArquivoApi } from '../../modelos/clienteApi.js';
import { IntroducaoPagina } from '../componentes/EstruturaSite.jsx';

const abasAdministrativas = ['Resumo', 'Candidaturas', 'Membros', 'Denúncias', 'Eventos'];

export function PainelAdministrativo() {
    const {
        repository, decidirCandidatura, moderarDenuncia, definirStatusMembro,
        criarEvento, atualizarEvento, definirStatusEvento, decidirInscricaoEvento,
        dataVersion, notificar
    } = usarControladorSite();
    const [aba, definirAba] = useState('Resumo');
    const [consulta, definirConsulta] = useState('');
    const pendentes = repository.applications.filter((item) => ['SUBMITTED', 'UNDER_REVIEW', 'FORWARDED'].includes(item.status));
    const denunciasAbertas = repository.reports.filter((item) => ['OPEN', 'IN_REVIEW'].includes(item.status));
    const candidaturasVisiveis = useMemo(
        () => pendentes.filter((item) => `${item.name} ${item.email} ${item.protocol}`.toLocaleLowerCase('pt-BR').includes(consulta.toLocaleLowerCase('pt-BR'))),
        [pendentes, consulta, dataVersion]
    );

    return <main className="admin-layout">
        <aside className="admin-sidebar">
            <p className="eyebrow">GESTÃO DA COMUNIDADE</p>
            <nav aria-label="Navegação administrativa">
                {abasAdministrativas.map((item) => <button className={aba === item ? 'selected' : ''} key={item} onClick={() => definirAba(item)}>
                    <span className="material-symbols-outlined">{item === 'Resumo' ? 'space_dashboard' : item === 'Candidaturas' ? 'person_add' : item === 'Membros' ? 'group' : item === 'Denúncias' ? 'flag' : 'event'}</span>
                    {item}{item === 'Candidaturas' && <small>{pendentes.length}</small>}
                </button>)}
                <Link to="/admin/blog"><span className="material-symbols-outlined">article</span>Gestão editorial</Link>
            </nav>
            <div className="admin-privacy-note"><span className="material-symbols-outlined">lock</span><p>Dados sensíveis disponíveis somente para pessoas autorizadas.</p></div>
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
                criarEvento={criarEvento}
                atualizarEvento={atualizarEvento}
                definirStatusEvento={definirStatusEvento}
                decidirInscricaoEvento={decidirInscricaoEvento}
            />}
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
                <button onClick={() => definirAba('Candidaturas')}><span className="material-symbols-outlined">person_search</span><span><strong>Revisar candidaturas</strong><small>{pendentes} aguardando</small></span><span>→</span></button>
                <button onClick={() => definirAba('Candidaturas')}><span className="material-symbols-outlined">description</span><span><strong>Ver laudos pendentes</strong><small>Acesso restrito à fila</small></span><span>→</span></button>
                <Link to="/admin/blog"><span className="material-symbols-outlined">edit_note</span><span><strong>Gerenciar conteúdo</strong><small>Artigos e comentários</small></span><span>→</span></Link>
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
        <label className="search-field"><span className="material-symbols-outlined">search</span><input value={consulta} onChange={(evento) => definirConsulta(evento.target.value)} placeholder="Buscar nome, e-mail ou protocolo" /></label>
        <div className="admin-application-list">{candidaturas.map((item) => <article className="admin-application-card" key={item.id}>
            <header className="admin-application-header"><div><h3>{item.name}</h3><p>{item.email}</p></div><SeloStatus status={item.status} /></header>
            <div className="admin-application-details">
                <div><span>Protocolo</span><strong>{item.protocol}</strong></div>
                <div><span>Nível de suporte</span><strong>{rotuloNivelSuporte(item.supportLevel)}</strong></div>
                <div><span>Enviada em</span><strong>{new Date(item.submittedAt).toLocaleDateString('pt-BR')}</strong></div>
                <div><span>Documento</span>{item.documentStatus === 'UPLOADED'
                    ? <button className="document-open-button" onClick={() => setDocumentApplication(item)}><span className="material-symbols-outlined">visibility</span>Abrir laudo</button>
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
        <label className="search-field"><span className="material-symbols-outlined">search</span><input value={consulta} onChange={(evento) => definirConsulta(evento.target.value)} placeholder="Buscar membro" /></label>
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
        <div className="sensitive-banner"><span className="material-symbols-outlined">shield</span><p>Preserve a identidade de quem denunciou. As decisões são registradas na auditoria.</p></div>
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
            </section>
            <div className="report-actions">
                <button className="button button-outline" aria-expanded={openReport === item.id} onClick={() => setOpenReport(openReport === item.id ? null : item.id)}>{openReport === item.id ? 'Ocultar detalhes do relato' : 'Ver detalhes do relato'}</button>
                <button className="button button-outline" onClick={() => moderarDenuncia(item.id, 'DISMISSED')}>Encerrar sem ação</button>
                <button className="button" onClick={() => moderarDenuncia(item.id, 'HIDDEN')}>{item.targetType === 'ACCOUNT' ? 'Suspender conta' : 'Ocultar conteúdo'}</button>
                <button className="button danger-action" onClick={() => moderarDenuncia(item.id, 'REMOVED')}>{item.targetType === 'ACCOUNT' ? 'Encerrar conta' : 'Remover conteúdo'}</button>
            </div>
            {openReport === item.id && <div className="report-context"><strong>Detalhes adicionais de quem denunciou</strong><p>{item.context || 'Nenhum detalhe adicional foi informado.'}</p></div>}
        </article>)}</div>
    </section>;
}

function PainelEventos({ events: eventos, criarEvento, atualizarEvento, definirStatusEvento, decidirInscricaoEvento }) {
    const [idSelecionado, setSelectedId] = useState('');
    const [address, setAddress] = useState({ postalCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '' });
    const [modalidade, setModalidade] = useState('PRESENCIAL');
    const [addressError, setAddressError] = useState('');
    const [lookingUpCep, setLookingUpCep] = useState(false);
    const selecionado = eventos.find((evento) => String(evento.id) === idSelecionado);

    useEffect(() => {
        setAddress(selecionado?.address || { postalCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '' });
        setModalidade(selecionado?.modality || 'PRESENCIAL');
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

    return <section className="panel">
        <div className="section-heading"><div><h2>Eventos e encontros</h2><p>Somente administradores cadastram e gerenciam encontros. Membros recebem um aviso quando há evento novo.</p></div></div>
        <label className="field"><span>Editar evento existente</span><select value={idSelecionado} onChange={(evento) => setSelectedId(evento.target.value)}><option value="">Criar novo evento</option>{eventos.map((item) => <option key={item.id} value={item.id}>{item.title} — {item.status === 'PUBLISHED' ? 'Agendado' : item.status === 'COMPLETED' ? 'Realizado' : 'Cancelado'}</option>)}</select></label>
        <form className="content-form" key={selecionado?.id || 'new-event'} onSubmit={aoEnviar}>
            <label className="field"><span>Título *</span><input name="title" required maxLength="200" defaultValue={selecionado?.title || ''} /></label>
            <label className="field"><span>Descrição *</span><textarea name="description" rows="4" required maxLength="10000" defaultValue={selecionado?.description || ''} /></label>
            <label className="field"><span>Data e hora *</span><input name="startsAt" type="datetime-local" required defaultValue={selecionado ? dataHoraEventoParaCampo(selecionado.startsAt) : ''} /></label>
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
        </div>}
        {eventos.length === 0 && <p className="empty-panel">Nenhum evento cadastrado.</p>}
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
