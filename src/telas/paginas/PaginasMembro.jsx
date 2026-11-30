import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { usarControladorSite } from '../../controladores/ControladorSite.jsx';
import { ImagemPerfil, AvisoInformativo, IntroducaoPagina } from '../componentes/EstruturaSite.jsx';
import { LinhaComentariosPublicos } from '../componentes/LinhaComentariosPublicos.jsx';
import { EditorTextoFormatado } from '../componentes/EditorTextoFormatado.jsx';
import { CarrosselCategorias } from '../componentes/CarrosselCategorias.jsx';
import communityPoster from '../../recursos/cartaz-comunidade-super-team.png';

const categoriasPadraoDiscussao = ['Hiperfocos', 'Mercado de Trabalho', 'Relacionamentos', 'Sensibilidade Sensorial', 'Encontros Presenciais'];
const imagensArtigos = [
    'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=82',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=82',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=82'
];

function caminhoPerfil(nome, conta, membros) {
    const nomeNormalizado = nome.trim().toLocaleLowerCase('pt-BR');
    if (conta?.name?.trim().toLocaleLowerCase('pt-BR') === nomeNormalizado) return '/perfil';
    const membro = membros.find((item) => {
        const nomeMembro = item.name.toLocaleLowerCase('pt-BR');
        return nomeMembro === nomeNormalizado || nomeMembro.startsWith(`${nomeNormalizado} `) || nomeMembro.split(/\s+/)[0] === nomeNormalizado;
    });
    return membro ? `/membros/${membro.id}` : null;
}

function NomeMembro({ name: nome, account: conta, members: membros, memberId: idMembro }) {
    const id = Number(idMembro);
    const caminho = id > 0
        ? id === Number(conta?.id) ? '/perfil' : `/membros/${id}`
        : caminhoPerfil(nome, conta, membros);
    return caminho ? <Link className="member-name-link" to={caminho}>{nome}</Link> : nome;
}

export function InicioMembro() {
    const { account: conta, profile: perfil, repository } = usarControladorSite();
    const proximoEvento = repository.events.find((evento) => new Date(evento.startsAt) > new Date());
    return <main className="member-home">
        <section className="member-welcome"><div><p className="eyebrow">SEU ESPAÇO NA COMUNIDADE</p><h1>Olá, {conta?.name?.split(' ')[0]}.</h1><p>Um lugar para trocar experiências, explorar interesses e participar no seu próprio ritmo.</p></div><span className="welcome-mark material-symbols-outlined" aria-hidden="true">diversity_3</span></section>
        <div className="member-dashboard-grid">
            <section className="member-main-column">
                <div className="section-heading"><div><p className="eyebrow">LEITURAS PARA VOCÊ</p><h2>Da comunidade</h2></div><Link to="/blog">Ir ao blog <span aria-hidden="true">→</span></Link></div>
                <div className="member-article-stack">{repository.articles.filter((item) => item.status === 'PUBLISHED').slice(0, 2).map((artigo, indice) => <LinhaArtigo article={artigo} index={indice} key={artigo.id} />)}</div>
                {repository.articles.filter((item) => item.status === 'PUBLISHED').length === 0 && <p className="empty-panel">Novos artigos serão publicados em breve.</p>}
                <section className="discussion-prompt"><div><p className="eyebrow">CONVERSA ABERTA</p><h2>O que você gostaria de compartilhar?</h2><p>Participe de um tópico ou comece uma conversa com a comunidade.</p></div><Link className="button" to="/comunidade">Explorar comunidade</Link></section>
            </section>
            <aside className="member-side-column">
                <section className="side-panel event-highlight"><p className="eyebrow">PRÓXIMO ENCONTRO</p>{proximoEvento ? <><span className="event-date-block"><strong>{new Date(proximoEvento.startsAt).toLocaleDateString('pt-BR', { day: '2-digit' })}</strong><small>{new Date(proximoEvento.startsAt).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase()}</small></span><h2>{proximoEvento.title}</h2><p>{proximoEvento.location}</p><Link className="underlined-link" to="/eventos">Ver detalhes <span aria-hidden="true">→</span></Link></> : <p>Novas datas serão publicadas em breve.</p>}</section>
                <section className="side-panel member-profile-mini"><ImagemPerfil name={conta?.name || ''} photo={perfil.profilePhoto} /><div><Link className="member-name-link" to="/perfil"><strong>{conta?.name}</strong></Link><span>Membro aprovado</span></div><Link to="/perfil" aria-label="Abrir perfil"><span className="material-symbols-outlined">arrow_forward</span></Link></section>
                <section className="side-panel quiet-reminder"><span className="material-symbols-outlined" aria-hidden="true">favorite</span><p>Você pode participar no seu ritmo. Pausas também fazem parte da conversa.</p></section>
            </aside>
        </div>
    </main>;
}

function LinhaArtigo({ article: artigo, index: indice }) {
    return <article className="member-article-row"><Link to={`/artigo/${artigo.slug}`} className="member-article-image"><img src={artigo.coverImageUrl || imagensArtigos[indice % imagensArtigos.length]} alt="" /></Link><div><span className="editorial-category">{artigo.categoryId}</span><h3><Link to={`/artigo/${artigo.slug}`}>{artigo.title}</Link></h3><p>{artigo.summary}</p><small>{new Date(artigo.publishedAt).toLocaleDateString('pt-BR')} · 5 min de leitura</small></div></article>;
}

export function PaginaBlog() {
    const { repository, dataVersion } = usarControladorSite();
    const [consulta, definirConsulta] = useState('');
    const [categoria, setCategory] = useState('Todas');
    const categories = repository.articleCategories?.length ? repository.articleCategories : ['Autoconhecimento', 'Vida adulta', 'Acessibilidade', 'Comunidade'];
    const artigos = useMemo(() => repository.articles.filter((artigo) => artigo.status === 'PUBLISHED' && (categoria === 'Todas' || artigo.categoryId === categoria) && `${artigo.title} ${artigo.summary} ${artigo.categoryId} ${artigo.authorId}`.toLocaleLowerCase('pt-BR').includes(consulta.toLocaleLowerCase('pt-BR'))), [repository, categoria, consulta, dataVersion]);
    const featured = artigos[0];
    return <main className="content-width page-stack"><section className="blog-masthead"><div><p className="eyebrow">INFORMAÇÃO, VIVÊNCIA E NEURODIVERSIDADE</p><h1>Histórias para acompanhar.</h1><p>Conteúdo, relatos e ideias para uma vida adulta mais acolhedora.</p></div><label className="search-field"><span className="material-symbols-outlined" aria-hidden="true">search</span><input type="search" aria-label="Buscar no blog" placeholder="Assunto, palavra ou autor" value={consulta} onChange={(evento) => definirConsulta(evento.target.value)} /></label></section><CarrosselCategorias classe="category-carousel-blog" itens={['Todas', ...categories]} selecionado={categoria} aoSelecionar={setCategory} rotulo="Categorias do blog" />{featured && <section className="editorial-feature"><Link to={`/artigo/${featured.slug}`} className="editorial-feature-image"><img src={featured.coverImageUrl || imagensArtigos[0]} alt={`Capa: ${featured.title}`} /></Link><div className="editorial-feature-copy"><span className="editorial-category">{featured.categoryId}</span><p className="eyebrow">EM DESTAQUE</p><h2><Link to={`/artigo/${featured.slug}`}>{featured.title}</Link></h2><p>{featured.summary}</p><Link className="underlined-link" to={`/artigo/${featured.slug}`}>Ler matéria <span aria-hidden="true">→</span></Link></div></section>}<section className="editorial-grid-section"><div className="section-heading"><div><p className="eyebrow">BIBLIOTECA</p><h2>Leituras recentes</h2></div><span>{artigos.length} conteúdos</span></div><div className="editorial-grid">{artigos.map((artigo, indice) => <article className="editorial-card" key={artigo.id}><Link to={`/artigo/${artigo.slug}`} className="editorial-card-image"><img src={artigo.coverImageUrl || imagensArtigos[indice % imagensArtigos.length]} alt={`Capa: ${artigo.title}`} /><span className="editorial-category">{artigo.categoryId}</span></Link><div><small>{new Date(artigo.publishedAt).toLocaleDateString('pt-BR')} · Equipe Super TEAM</small><h3><Link to={`/artigo/${artigo.slug}`}>{artigo.title}</Link></h3><p>{artigo.summary}</p><Link className="underlined-link" to={`/artigo/${artigo.slug}`}>Ler matéria <span aria-hidden="true">→</span></Link></div></article>)}</div>{artigos.length === 0 && <p className="empty-panel">Nenhum artigo corresponde à busca.</p>}</section></main>;
}

export function PaginaArtigo() {
    const { slug } = useParams();
    const { repository, account: conta, adicionarComentarioArtigo, alternarReacaoArtigo, alternarArtigoSalvo, alternarReacaoComentarioArtigo, criarDenuncia, notificar } = usarControladorSite();
    const artigo = repository.articles.find((item) => item.slug === slug);
    const [comentario, setComment] = useState('');
    if (!artigo || artigo.status !== 'PUBLISHED') return <main className="content-width empty-state"><h1>Artigo não encontrado.</h1><Link to="/blog">Voltar ao blog</Link></main>;
    const liked = artigo.reactions?.LIKE?.active || false;
    const saved = repository.articleSaves.has(`${conta?.id}:${artigo.id}`);
    const comentarios = artigo.comments || [];
    const addComment = async (evento) => {
        evento.preventDefault();
        if (await adicionarComentarioArtigo(artigo.id, comentario)) setComment('');
    };
    const reportComment = (idComentario, motivo, detalhes) => criarDenuncia({ targetType: 'COMMENT', targetId: idComentario, reason: motivo, details: detalhes });
    const salvarArtigo = async () => {
        const isSaved = await alternarArtigoSalvo(artigo.id);
        if (typeof isSaved === 'boolean') notificar(isSaved ? 'Artigo salvo.' : 'Artigo removido dos salvos.', 'info');
    };
    return <main className="content-width page-stack article-page">
        <div className="article-breadcrumb"><Link to="/blog">Blog</Link><span>/</span><span>{artigo.categoryId}</span></div>
        <div className="article-layout">
            <div>
                <article className="article-content">
                    <img className="article-cover" src={artigo.coverImageUrl || imagensArtigos[0]} alt={`Capa: ${artigo.title}`} />
                    <header className="article-heading"><span className="editorial-category">{artigo.categoryId}</span><h1>{artigo.title}</h1><p>{artigo.publishedAt ? new Date(artigo.publishedAt).toLocaleDateString('pt-BR') : 'Rascunho'} · Por <strong>{artigo.authorId === conta?.id ? conta.name : artigo.authorName || 'Equipe Super TEAM'}</strong> · 5 min de leitura</p></header>
                    <div className="article-body rich-text-output" dangerouslySetInnerHTML={{ __html: artigo.body }} />
                    <div className="article-actions">
                        <button onClick={() => { navigator.clipboard?.writeText(window.location.href).then(() => notificar('Link copiado para compartilhar.')).catch(() => notificar('Copie o endereço desta página para compartilhar.', 'info')); }}><span className="material-symbols-outlined">share</span>Compartilhar</button>
                        {conta ? <>
                            <button className={liked ? 'active' : ''} aria-pressed={liked} onClick={() => alternarReacaoArtigo(artigo.id)}><span className="material-symbols-outlined">favorite</span>{liked ? 'Curtido' : 'Curtir'} · {artigo.reactions?.LIKE?.count || 0}</button>
                            <button aria-pressed={saved} onClick={salvarArtigo}><span className="material-symbols-outlined">bookmark</span>{saved ? 'Salvo' : 'Salvar'}</button>
                        </> : <Link className="underlined-link" to="/login">Entre para curtir ou salvar</Link>}
                    </div>
                </article>
                <section className="comments-panel">
                    <div className="section-heading"><div><p className="eyebrow">ESPAÇO DE CONVERSA</p><h2>Comentários <span>({comentarios.length})</span></h2></div></div>
                    {conta
                        ? <form className="comment-form" onSubmit={addComment}><EditorTextoFormatado id="article-comment" name="comment" label="Compartilhe sua experiência com respeito e cuidado." value={comentario} onChange={setComment} placeholder="Escreva um comentário..." maxLength={10000} /><button className="button" type="submit">Publicar comentário</button></form>
                        : <p className="empty-panel">Para comentar, <Link to="/login">entre na sua conta</Link>.</p>}
                    <LinhaComentariosPublicos comments={comentarios} currentAccountId={conta?.id} onReply={(corpo, parentId) => adicionarComentarioArtigo(artigo.id, corpo, parentId)} onReaction={(idComentario) => alternarReacaoComentarioArtigo(artigo.id, idComentario)} onReport={reportComment} somenteLeitura={!conta} />
                </section>
            </div>
            <aside className="article-related"><p className="eyebrow">CONTINUE EXPLORANDO</p><h2>Recomendados</h2>{repository.articles.filter((item) => item.id !== artigo.id && item.status === 'PUBLISHED').slice(0, 3).map((item) => <Link className="related-link" key={item.id} to={`/artigo/${item.slug}`}><span>{item.categoryId}</span><strong>{item.title}</strong><small>5 min de leitura</small></Link>)}</aside>
        </div>
    </main>;
}

export function PaginaComunidade() {
    const { account: conta, repository, criarCategoriaDiscussao, alternarReacaoDiscussao, dataVersion } = usarControladorSite();
    const navegar = useNavigate();
    const [categoria, setCategory] = useState('Todos os tópicos');
    const [consulta, definirConsulta] = useState('');
    const [novaCategoria, setNewCategory] = useState('');
    const [categoryError, setCategoryError] = useState('');
    const discussionCategories = repository.discussionCategories?.length
        ? repository.discussionCategories : categoriasPadraoDiscussao;
    const discussoes = useMemo(() => repository.discussions
        .filter((item) => (categoria === 'Todos os tópicos' || item.categoryId === categoria)
            && `${item.title} ${item.body} ${item.categoryId}`.toLocaleLowerCase('pt-BR').includes(consulta.toLocaleLowerCase('pt-BR')))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [repository, categoria, consulta, dataVersion]);
    const adicionarCategoria = async (evento) => {
        evento.preventDefault();
        const nome = novaCategoria.trim();
        if (nome.length < 2) {
            setCategoryError('A categoria deve ter pelo menos 2 caracteres.');
            return;
        }
        const resultado = await criarCategoriaDiscussao(nome);
        if (!resultado?.name) {
            setCategoryError('Não foi possível criar a categoria. Confira se ela já existe.');
            return;
        }
        setCategory(resultado.name);
        setNewCategory('');
        setCategoryError('');
    };
    return <main className="content-width page-stack">
        <IntroducaoPagina eyebrow="ESPAÇO DE CONVIVÊNCIA" title="Comunidade & fórum" text="Trocas respeitosas, no seu ritmo. Escolha um tópico ou inicie uma conversa." action={<Link to="/forum" className="button"><span className="material-symbols-outlined">add</span>Nova discussão</Link>} />
        <AvisoInformativo>Publicações e denúncias são processadas pela API e validadas conforme sua sessão.</AvisoInformativo>
        <div className="community-layout">
            <aside className="community-sidebar">
                <h2>Categorias</h2>
                <CarrosselCategorias classe="category-carousel-community" itens={['Todos os tópicos', ...discussionCategories]} selecionado={categoria} aoSelecionar={setCategory} rotulo="Categorias de discussão" />
                <form className="category-add-form community-category-form" onSubmit={adicionarCategoria}>
                    <label className="field"><span>Nova categoria</span><input value={novaCategoria} onChange={(evento) => { setNewCategory(evento.target.value); setCategoryError(''); }} maxLength="80" required placeholder="Ex.: Rotina e bem-estar" /></label>
                    <button className="button button-small" type="submit">Adicionar</button>
                </form>
                {categoryError && <p className="form-error" role="alert">{categoryError}</p>}
                <div className="community-guideline"><span className="material-symbols-outlined">favorite</span><strong>Um lembrete gentil</strong><p>Este é um ambiente neurodivergente seguro. Mantenha o respeito e evite julgamentos.</p></div>
            </aside>
            <section className="discussion-feed">
                <div className="feed-tools"><label className="search-field"><span className="material-symbols-outlined">search</span><input aria-label="Buscar discussões" placeholder="Pesquisar conversas" value={consulta} onChange={(evento) => definirConsulta(evento.target.value)} /></label></div>
                {discussoes.filter((item) => item.status === 'PUBLISHED').map((item) => {
                    const authorName = item.authorName || item.authorId;
                    const curtidas = item.reactions?.LIKE || { count: 0, active: false };
                    const naoCurtidas = item.reactions?.DISLIKE || { count: 0, active: false };
                    const abrirDiscussao = (evento) => {
                        if (evento.target.closest('a, button, input, textarea, select, summary')) return;
                        navegar(`/discussao/${item.id}`);
                    };
                    const ativarDiscussao = (evento) => {
                        if (evento.target === evento.currentTarget && ['Enter', ' '].includes(evento.key)) {
                            evento.preventDefault();
                            navegar(`/discussao/${item.id}`);
                        }
                    };
                    const reagir = (evento, tipo) => {
                        evento.stopPropagation();
                        alternarReacaoDiscussao(item.id, tipo);
                    };
                    return <article
                        className="discussion-card"
                        key={item.id}
                        role="group"
                        tabIndex={0}
                        aria-label={`Publicação: ${item.title}. Pressione Enter para abrir.`}
                        aria-keyshortcuts="Enter Space"
                        onClick={abrirDiscussao}
                        onKeyDown={ativarDiscussao}
                    >
                        <div className="discussion-copy"><div className="discussion-meta"><span>{item.categoryId}</span><span className="verified-label"><span className="material-symbols-outlined">verified</span> Comunidade</span></div><h2><Link to={`/discussao/${item.id}`}>{item.title}</Link></h2><div className="discussion-preview rich-text-output" dangerouslySetInnerHTML={{ __html: item.body }} /><footer><span>Por <strong><NomeMembro name={authorName} account={conta} members={repository.members} memberId={item.authorId} /></strong></span><Link to={`/discussao/${item.id}`}>{item.comments.length} respostas</Link><span>há pouco</span><Link className="report-link" to={`/discussao/${item.id}`} state={{ reportOpen: true }}>Denunciar</Link></footer>
                            <div className="discussion-reactions">
                                <button className={curtidas.active ? 'active' : ''} type="button" aria-label={`Curtir publicação, ${curtidas.count} curtidas`} aria-pressed={curtidas.active} onClick={(evento) => reagir(evento, 'LIKE')}><span className="material-symbols-outlined" aria-hidden="true">thumb_up</span>{curtidas.count}</button>
                                <button className={naoCurtidas.active ? 'active' : ''} type="button" aria-label={`Não curtir publicação, ${naoCurtidas.count} avaliações negativas`} aria-pressed={naoCurtidas.active} onClick={(evento) => reagir(evento, 'DISLIKE')}><span className="material-symbols-outlined" aria-hidden="true">thumb_down</span>{naoCurtidas.count}</button>
                            </div>
                        </div>
                    </article>;
                })}
                {discussoes.filter((item) => item.status === 'PUBLISHED').length === 0 && <p className="empty-panel">Nenhuma discussão encontrada nessa categoria.</p>}
            </section>
        </div>
    </main>;
}

export function PaginaForum() {
    const { adicionarDiscussao, criarCategoriaDiscussao, repository } = usarControladorSite();
    const [erro, definirErro] = useState('');
    const [corpo, setBody] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [novaCategoria, setNewCategory] = useState('');
    const [creatingCategory, setCreatingCategory] = useState(false);
    const discussionCategories = repository.discussionCategories?.length
        ? repository.discussionCategories : categoriasPadraoDiscussao;
    const aoEnviar = (evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        if (`${dados.get('title')}`.trim().length < 5 || corpo.replace(/<[^>]*>/g, '').trim().length < 12) { definirErro('Inclua um título com pelo menos 5 caracteres e uma descrição mais completa.'); return; }
        adicionarDiscussao({ categoryId: selectedCategory, title: dados.get('title').trim(), body: corpo });
    };
    const adicionarCategoria = async () => {
        const nome = novaCategoria.trim();
        if (nome.length < 2) {
            definirErro('A categoria deve ter pelo menos 2 caracteres.');
            return;
        }
        const resultado = await criarCategoriaDiscussao(nome);
        if (!resultado?.name) {
            definirErro('Não foi possível criar a categoria. Confira se ela já existe.');
            return;
        }
        setSelectedCategory(resultado.name);
        setNewCategory('');
        setCreatingCategory(false);
        definirErro('');
    };
    return <main className="content-width page-stack form-page">
        <Link className="back-link" to="/comunidade">← Voltar à comunidade</Link>
        <section className="form-page-heading"><p className="eyebrow">COMECE UMA CONVERSA</p><h1>Nova discussão</h1><p>Compartilhe uma pergunta ou experiência com a comunidade.</p></section>
        <AvisoInformativo>Não inclua informações clínicas, dados de contato ou detalhes que identifiquem outra pessoa.</AvisoInformativo>
        <form className="content-form" onSubmit={aoEnviar}>
            <label className="field"><span>Categoria *</span><select name="category" value={selectedCategory} onChange={(evento) => setSelectedCategory(evento.target.value)} required><option value="" disabled>Selecione uma categoria</option>{discussionCategories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            <button className="text-button" type="button" onClick={() => { setCreatingCategory((open) => !open); definirErro(''); }}>+ Criar nova categoria</button>
            {creatingCategory && <div className="category-add-form forum-category-add"><label className="field"><span>Nome da categoria</span><input value={novaCategoria} onChange={(evento) => { setNewCategory(evento.target.value); definirErro(''); }} maxLength="80" placeholder="Ex.: Rotina e bem-estar" /></label><button className="button button-small" type="button" onClick={adicionarCategoria}>Adicionar categoria</button></div>}
            <label className="field"><span>Título *</span><input name="title" required maxLength="120" placeholder="Ex.: Como vocês organizam pausas no trabalho?" /></label>
            <EditorTextoFormatado id="new-discussion-body" name="body" label="Descrição *" value={corpo} onChange={setBody} placeholder="Conte um pouco mais sobre o assunto..." maxLength={20000} />
            {erro && <p className="form-error" role="alert">{erro}</p>}
            <button className="button" type="submit">Publicar discussão <span aria-hidden="true">→</span></button>
        </form>
    </main>;
}

export function PaginaDiscussao() {
    const { discussionId: idDiscussao } = useParams();
    const location = useLocation();
    const { account: conta, repository, adicionarRespostaDiscussao, alternarReacaoRespostaDiscussao, alternarReacaoDiscussao, criarDenuncia, atualizarDiscussao, removerDiscussao, notificar } = usarControladorSite();
    const discussao = repository.discussions.find((item) => Number(item.id) === Number(idDiscussao));
    const [reply, setReply] = useState('');
    const [reportOpen, setReportOpen] = useState(Boolean(location.state?.reportOpen));
    const [editing, setEditing] = useState(false);
    const [confirmRemoval, setConfirmRemoval] = useState(false);
    const [editTitle, setEditTitle] = useState(discussao?.title || '');
    const [editBody, setEditBody] = useState(discussao?.body || '');
    const [editError, setEditError] = useState('');
    if (!discussao) return <main className="content-width empty-state"><h1>Discussão não encontrada.</h1><Link to="/comunidade">Voltar à comunidade</Link></main>;
    if (discussao.status !== 'PUBLISHED') return <main className="content-width empty-state"><h1>Esta discussão não está mais disponível.</h1><Link to="/comunidade">Voltar à comunidade</Link></main>;
    const isAuthor = Number(discussao.authorId) === Number(conta?.id);
    const sendReply = async (evento) => {
        evento.preventDefault();
        if (await adicionarRespostaDiscussao(discussao.id, reply)) setReply('');
    };
    const reportDiscussion = async (evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        const resultado = await criarDenuncia({ targetType: 'DISCUSSION', targetId: discussao.id, reason: dados.get('reason'), details: dados.get('details') });
        if (resultado) setReportOpen(false);
    };
    const saveEdit = async (evento) => {
        evento.preventDefault();
        if (await atualizarDiscussao(discussao.id, { title: editTitle, body: editBody })) {
            setEditing(false);
            setEditError('');
        } else {
            setEditError('Revise o título e o texto antes de salvar.');
        }
    };
    return <main className="content-width page-stack discussion-detail-page">
        <Link className="back-link" to="/comunidade">← Comunidade</Link>
        <article className="discussion-detail">
            <div>
                <div className="discussion-meta"><span>{discussao.categoryId}</span><span className="verified-label">Membro da comunidade</span></div>
                <p className="eyebrow">INICIADA POR <NomeMembro name={discussao.authorName || `${discussao.authorId}`} account={conta} members={repository.members} memberId={discussao.authorId} /></p>
                {editing ? <form className="discussion-edit-form" onSubmit={saveEdit}>
                    <label className="field"><span>Título</span><input value={editTitle} onChange={(evento) => setEditTitle(evento.target.value)} maxLength="200" required /></label>
                    <EditorTextoFormatado id="discussion-edit-body" name="body" label="Texto" value={editBody} onChange={setEditBody} placeholder="Edite sua publicação..." maxLength={20000} />
                    {editError && <p className="form-error" role="alert">{editError}</p>}
                    <div className="discussion-author-actions"><button className="button" type="submit">Salvar edição</button><button className="button button-outline" type="button" onClick={() => { setEditing(false); setEditTitle(discussao.title); setEditBody(discussao.body); }}>Cancelar</button></div>
                </form> : <>
                    <h1>{discussao.title}</h1><div className="discussion-body rich-text-output" dangerouslySetInnerHTML={{ __html: discussao.body }} />
                    <div className="discussion-reactions">
                        <button className={discussao.reactions?.LIKE?.active ? 'active' : ''} type="button" aria-label={`Curtir publicação, ${discussao.reactions?.LIKE?.count || 0} curtidas`} aria-pressed={Boolean(discussao.reactions?.LIKE?.active)} onClick={() => alternarReacaoDiscussao(discussao.id, 'LIKE')}><span className="material-symbols-outlined" aria-hidden="true">thumb_up</span>{discussao.reactions?.LIKE?.count || 0} Curtir</button>
                        <button className={discussao.reactions?.DISLIKE?.active ? 'active' : ''} type="button" aria-label={`Não curtir publicação, ${discussao.reactions?.DISLIKE?.count || 0} avaliações negativas`} aria-pressed={Boolean(discussao.reactions?.DISLIKE?.active)} onClick={() => alternarReacaoDiscussao(discussao.id, 'DISLIKE')}><span className="material-symbols-outlined" aria-hidden="true">thumb_down</span>{discussao.reactions?.DISLIKE?.count || 0} Não curtir</button>
                    </div>
                    {isAuthor && <div className="discussion-author-actions"><button className="text-button" onClick={() => setEditing(true)}>Editar tópico</button><button className="text-button danger-text" onClick={() => setConfirmRemoval(true)}>Remover tópico</button></div>}
                    {confirmRemoval && <div className="inline-confirm"><p>Remover este tópico da comunidade? Ele deixará de aparecer no feed.</p><button className="button danger-action" onClick={() => removerDiscussao(discussao.id)}>Confirmar remoção</button><button className="button button-outline" onClick={() => setConfirmRemoval(false)}>Manter tópico</button></div>}
                    <div className="discussion-share-actions"><button className="text-button" onClick={() => { navigator.clipboard?.writeText(window.location.href).then(() => notificar('Link copiado.')).catch(() => notificar('Copie o endereço desta página para compartilhar.', 'info')); }}>Compartilhar</button><button className="text-button" onClick={() => setReportOpen((open) => !open)}>{reportOpen ? 'Cancelar denúncia' : 'Denunciar'}</button></div>
                </>}
            </div>
        </article>
        {reportOpen && <form className="comments-panel report-form" onSubmit={reportDiscussion}><label className="field"><span>Motivo *</span><select name="reason" required><option value="">Selecione o motivo</option><option>Conteúdo ofensivo</option><option>Exposição de informação pessoal</option><option>Spam</option><option>Outro</option></select></label><label className="field"><span>Detalhes (opcional)</span><textarea name="details" rows="3" maxLength="500" /></label><button className="button" type="submit">Enviar denúncia</button></form>}
        <section className="comments-panel">
            <div className="section-heading"><h2>Respostas ({discussao.comments.length})</h2></div>
            <form className="comment-form" onSubmit={sendReply}><EditorTextoFormatado id="discussion-reply" name="reply" label="Sua resposta" value={reply} onChange={setReply} placeholder="Responda com respeito e cuidado..." maxLength={10000} /><button className="button" type="submit">Responder</button></form>
            <LinhaComentariosPublicos comments={discussao.comments} currentAccountId={conta?.id} onReply={(corpo, parentId) => adicionarRespostaDiscussao(discussao.id, corpo, parentId)} onReaction={(responseId) => alternarReacaoRespostaDiscussao(discussao.id, responseId)} onReport={(responseId, motivo, detalhes) => criarDenuncia({ targetType: 'FORUM_REPLY', targetId: responseId, reason: motivo, details: detalhes })} />
        </section>
    </main>;
}

export function PaginaMensagens() {
    const { repository, activeConversation, setActiveConversation, enviarMensagem, dataVersion } = usarControladorSite();
    const [consulta, definirConsulta] = useState('');
    const [mensagem, setMessage] = useState('');
    const conversations = repository.conversations.filter((item) => item.name.toLocaleLowerCase('pt-BR').includes(consulta.toLocaleLowerCase('pt-BR')));
    const conversation = repository.conversations.find((item) => item.id === activeConversation) || repository.conversations[0];
    const aoEnviar = async (evento) => { evento.preventDefault(); if (await enviarMensagem(mensagem)) setMessage(''); };
    if (!conversation) return <main className="content-width page-stack"><IntroducaoPagina eyebrow="CONVERSAS PRIVADAS" title="Mensagens" text="Os pedidos de conversa ficam disponíveis nas notificações. Para iniciar um pedido, acesse o perfil da pessoa." /><section className="empty-panel messages-empty"><span className="material-symbols-outlined" aria-hidden="true">forum</span><h2>Nenhuma conversa disponível</h2><p>Visite uma publicação na comunidade e abra o perfil de quem publicou ou respondeu para pedir permissão para enviar mensagem.</p><Link className="button" to="/comunidade">Ir para a comunidade</Link></section></main>;
    return <main className="content-width page-stack">
        <IntroducaoPagina eyebrow="CONVERSAS PRIVADAS" title="Mensagens" text="As conversas só começam quando as duas pessoas autorizam o contato." />
        <section className="chat-app" key={dataVersion}>
            <aside className="chat-sidebar">
                <header><h2>Conversas</h2></header>
                <label className="search-field"><span className="material-symbols-outlined">search</span><input aria-label="Pesquisar conversas" placeholder="Pesquisar conversas" value={consulta} onChange={(evento) => definirConsulta(evento.target.value)} /></label>
                <div className="conversation-list">{conversations.map((item) => <button className={item.id === activeConversation ? 'selected' : ''} key={item.id} onClick={() => setActiveConversation(item.id)}><span className="avatar-initials">{item.initials}</span><span><strong>{item.name}</strong><small>{item.preview}</small></span></button>)}</div>
            </aside>
            <section className="chat-main">
                <header><span className="avatar-initials">{conversation.initials}</span><div><strong>{conversation.name}</strong><small>Conversa privada entre membros</small></div></header>
                <div className="message-list" aria-live="polite">{conversation.messages.map((item, indice) => <article className={`message-bubble ${item.from === 'me' ? 'outgoing' : 'incoming'}`} key={`${item.time}-${indice}`}><p>{item.body}</p><small>{item.time}</small></article>)}</div>
                <form className="message-form" onSubmit={aoEnviar}><input aria-label="Escreva uma mensagem" value={mensagem} onChange={(evento) => setMessage(evento.target.value)} placeholder="Escreva uma mensagem..." required maxLength="2000" /><button className="button" type="submit" aria-label="Enviar mensagem"><span className="material-symbols-outlined">send</span></button></form>
            </section>
        </section>
    </main>;
}

export function PaginaEventos() {
    const { account: conta, repository, inscreverEvento, cancelarInscricaoEvento, marcarNotificacoesEventosLidas } = usarControladorSite();
    const upcoming = repository.events.filter((evento) => evento.status === 'PUBLISHED' && new Date(evento.startsAt) > new Date());
    const recordings = repository.events.filter((evento) => evento.status === 'COMPLETED' && evento.recordingUrl);
    useEffect(() => {
        if (conta?.role === 'MEMBER') marcarNotificacoesEventosLidas();
    }, [conta?.id, conta?.role]);
    return <main className="content-width page-stack">
        <IntroducaoPagina eyebrow="APRENDIZADO E CONVIVÊNCIA" title="Encontros e eventos" text="Momentos de troca, informação e presença da comunidade." />
        <section className="event-grid">{upcoming.map((evento, indice) => {
            const registration = evento.registrations.find((item) => Number(item.accountId) === Number(conta?.id) && item.status !== 'CANCELLED');
            return <article className="event-card" key={evento.id}>
                <div className={`event-art event-art-${indice + 1}`}><span className="material-symbols-outlined">{indice === 0 ? 'groups' : indice === 1 ? 'psychology' : 'diversity_3'}</span><span>ENCONTRO</span></div>
                <div className="event-card-body">
                    <p className="eyebrow">{new Date(evento.startsAt).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</p>
                    <h2>{evento.title}</h2><p>{evento.description}</p>
                    <div className="event-facts">
                        <span><span className="material-symbols-outlined">schedule</span>{new Date(evento.startsAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                        <span><span className="material-symbols-outlined">{evento.modality === 'ONLINE' ? 'videocam' : 'location_on'}</span>{evento.modality === 'ONLINE' ? 'Online' : evento.modality === 'HIBRIDO' ? `Híbrido · ${evento.location}` : evento.location}</span>
                        {evento.accessLink && (!evento.requiresApproval || registration?.status === 'CONFIRMED') && <a className="underlined-link" href={evento.accessLink} target="_blank" rel="noreferrer">Acessar evento online <span aria-hidden="true">→</span></a>}
                    </div>
                    {registration?.status === 'CONFIRMED' && <><button className="button button-outline" disabled>Inscrição confirmada</button><button className="text-button danger-text" onClick={() => cancelarInscricaoEvento(evento.id)}>Cancelar inscrição</button></>}
                    {registration?.status === 'PENDING' && <><button className="button button-outline" disabled>Aguardando aprovação</button><button className="text-button danger-text" onClick={() => cancelarInscricaoEvento(evento.id)}>Cancelar solicitação</button></>}
                    {registration?.status === 'REJECTED' && <><p className="event-registration-note">Sua solicitação anterior foi recusada. Você pode enviar um novo pedido.</p><button className="button" onClick={() => inscreverEvento(evento.id)}>Solicitar novamente</button></>}
                    {!registration && <button className="button" onClick={() => inscreverEvento(evento.id)}>{evento.requiresApproval ? 'Solicitar participação' : 'Participar'} <span aria-hidden="true">→</span></button>}
                </div>
            </article>;
        })}</section>
        {upcoming.length === 0 && <p className="empty-panel">Não há encontros agendados no momento.</p>}
        <section className="recordings-section"><p className="eyebrow">ACERVO</p><h2>Conteúdos anteriores</h2><div className="recordings-row">{recordings.map((evento) => <article key={evento.id}><span className="material-symbols-outlined">play_circle</span><h3>{evento.title}</h3><small>{new Date(evento.startsAt).toLocaleDateString('pt-BR')}</small><a className="underlined-link" href={evento.recordingUrl} target="_blank" rel="noreferrer">Assistir gravação <span aria-hidden="true">→</span></a></article>)}</div>{recordings.length === 0 && <p className="empty-panel">Gravações serão disponibilizadas quando houver encontros concluídos.</p>}</section>
    </main>;
}

export function PaginaPerfil() {
    const { account: conta, profile: perfil } = usarControladorSite();
    const membro = perfil.name || conta?.name || '';
    return <main className="content-width page-stack profile-page">
        <IntroducaoPagina eyebrow="ÁREA DO MEMBRO" title="Meu perfil" text="Informações que você compartilha com a comunidade." action={<Link to="/perfil/editar" className="button"><span className="material-symbols-outlined">edit</span>Editar perfil</Link>} />
        <AvisoInformativo>Você controla quem pode ver seu perfil. Evite compartilhar informações pessoais ou clínicas.</AvisoInformativo>
        <CartaoPerfil member={{ ...perfil, name: membro }} />
    </main>;
}

function CartaoPerfil({ member: membro }) {
    return <section className="profile-card">
        <header className="profile-header"><ImagemPerfil name={membro.name} photo={membro.profilePhoto} nomeClasse="profile-avatar" /><div><h2>{membro.name}</h2><span className="verified-label"><span className="material-symbols-outlined">verified</span> Membro aprovado</span><p>Membro desde {membro.joined || 'data não informada'}</p></div></header>
        <div className="profile-tags"><span><span className="material-symbols-outlined">location_on</span>{membro.city || 'Cidade não informada'}</span><span><span className="material-symbols-outlined">visibility</span>{membro.visibility === 'PRIVATE' ? 'Perfil privado' : 'Visível para membros'}</span></div>
        {membro.biography && <section className="profile-section"><h3>Sobre mim</h3><p>{membro.biography}</p></section>}
        {membro.interests?.length > 0 && <section className="profile-section"><h3>Interesses</h3><div className="interest-list">{membro.interests.map((interest) => <span key={interest}>{interest}</span>)}</div></section>}
        <section className="profile-section"><h3>Contato</h3><p>Seus dados de contato não são exibidos neste perfil.</p></section>
    </section>;
}

export function PaginaPerfilMembro() {
    const { memberId: idMembro } = useParams();
    const { account: conta, profile: perfil, repository, criarConversa } = usarControladorSite();
    const navegar = useNavigate();
    const [solicitacaoConversa, definirSolicitacaoConversa] = useState('');
    const [enviandoSolicitacao, definirEnviandoSolicitacao] = useState(false);
    const membro = repository.members.find((item) => Number(item.id) === Number(idMembro));
    useEffect(() => {
        definirSolicitacaoConversa('');
    }, [idMembro]);

    if (!membro) return <main className="content-width empty-state"><h1>Perfil não encontrado.</h1><Link to="/comunidade">Voltar à comunidade</Link></main>;

    const ehProprioPerfil = Number(membro.id) === Number(conta?.id);
    const detalhes = ehProprioPerfil ? { ...membro, ...perfil } : membro;
    const pedirPermissaoConversa = async () => {
        definirEnviandoSolicitacao(true);
        try {
            const resultado = await criarConversa(membro.id);
            if (resultado?.status === 'PENDING') definirSolicitacaoConversa('PENDING');
            if (resultado?.status === 'INCOMING') definirSolicitacaoConversa('INCOMING');
            if (resultado?.status === 'ACCEPTED') navegar('/mensagens');
        } finally {
            definirEnviandoSolicitacao(false);
        }
    };
    const acaoConversa = solicitacaoConversa === 'PENDING'
        ? <button className="button button-outline" type="button" disabled>Solicitação enviada</button>
        : solicitacaoConversa === 'INCOMING'
            ? <button className="button button-outline" type="button" disabled>Confira suas notificações</button>
            : <button className="button" type="button" disabled={enviandoSolicitacao} onClick={pedirPermissaoConversa}>{enviandoSolicitacao ? 'Enviando solicitação...' : 'Pedir permissão para enviar mensagem'}</button>;
    if (!ehProprioPerfil && detalhes.visibility === 'PRIVATE') {
        return <main className="content-width page-stack profile-page"><Link className="back-link" to="/comunidade">← Voltar à comunidade</Link><section className="empty-panel profile-private"><span className="material-symbols-outlined" aria-hidden="true">lock</span><h1>Perfil oculto</h1><p>{detalhes.name} escolheu manter as informações do perfil privadas. Você ainda pode pedir autorização para conversar.</p>{acaoConversa}</section></main>;
    }

    return <main className="content-width page-stack profile-page">
        <Link className="back-link" to="/comunidade">← Voltar à comunidade</Link>
        <IntroducaoPagina eyebrow="PERFIL DA COMUNIDADE" title={detalhes.name} text="Informações compartilhadas por este membro." action={ehProprioPerfil ? <Link to="/perfil/editar" className="button"><span className="material-symbols-outlined">edit</span>Editar perfil</Link> : acaoConversa} />
        <CartaoPerfil member={detalhes} />
    </main>;
}

export function PaginaEdicaoPerfil() {
    const { account: conta, profile: perfil, atualizarPerfil, atualizarFotoPerfil } = usarControladorSite();
    const [saved, setSaved] = useState(false);
    const [foto, setPhoto] = useState(perfil.profilePhoto || '');
    const [arquivoFoto, setPhotoFile] = useState(null);
    const [photoChanged, setPhotoChanged] = useState(false);
    const [photoError, setPhotoError] = useState('');
    const aoAlterarFoto = (evento) => {
        const arquivo = evento.target.files?.[0];
        if (!arquivo) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) {
            setPhotoError('Escolha uma imagem JPG, PNG ou WEBP.');
            evento.target.value = '';
            return;
        }
        if (arquivo.size > 1024 * 1024) {
            setPhotoError('A foto deve ter no máximo 1 MB.');
            evento.target.value = '';
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result !== 'string') {
                setPhotoError('Não foi possível carregar esta imagem.');
                return;
            }
            setPhoto(reader.result);
            setPhotoFile(arquivo);
            setPhotoChanged(true);
            setPhotoError('');
            setSaved(false);
        };
        reader.onerror = () => setPhotoError('Não foi possível ler esta imagem. Tente outro arquivo.');
        reader.readAsDataURL(arquivo);
        evento.target.value = '';
    };
    const aoEnviar = async (evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        const salvo = await atualizarPerfil({
            name: dados.get('name').trim(),
            city: dados.get('city').trim(),
            biography: dados.get('bio').trim(),
            visibility: dados.get('visibility'),
            interests: dados.get('interests').split(',').map((item) => item.trim()).filter(Boolean)
        });
        if (!salvo) {
            setSaved(false);
            return;
        }
        if (photoChanged) {
            const fotoSalva = await atualizarFotoPerfil(arquivoFoto);
            if (!fotoSalva) {
                setSaved(false);
                return;
            }
        }
        setSaved(true);
    };
    return <main className="content-width page-stack form-page">
        <Link className="back-link" to="/perfil">← Voltar ao perfil</Link>
        <section className="form-page-heading"><p className="eyebrow">PREFERÊNCIAS E VISIBILIDADE</p><h1>Editar perfil</h1><p>Compartilhe somente o que fizer sentido para você.</p></section>
        <AvisoInformativo>Não inclua dados clínicos no perfil. As alterações são salvas na sua conta.</AvisoInformativo>
        <form className="content-form" onSubmit={aoEnviar}>
            <div className="field">
                <span>Foto de perfil</span>
                <div className="profile-photo-field">
                    <ImagemPerfil name={perfil.name || conta?.name || 'Alexandre Silva'} photo={foto} nomeClasse="profile-avatar" />
                    <label className="file-drop profile-photo-picker"><span className="material-symbols-outlined" aria-hidden="true">add_a_photo</span><strong>Escolher foto</strong><small>JPG, PNG ou WEBP · até 1 MB</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={aoAlterarFoto} /></label>
                    {foto && <button className="text-button" type="button" onClick={() => { setPhoto(''); setPhotoFile(null); setPhotoChanged(true); setSaved(false); }}>Remover foto</button>}
                </div>
                {photoError && <p className="form-error" role="alert">{photoError}</p>}
            </div>
            <label className="field"><span>Nome de exibição</span><input name="name" defaultValue={perfil.name || conta?.name || 'Alexandre Silva'} required /></label>
            <label className="field"><span>Cidade</span><input name="city" defaultValue={perfil.city} required /></label>
            <label className="field"><span>Biografia</span><textarea name="bio" rows="5" maxLength="500" defaultValue={perfil.biography} /></label>
            <fieldset className="field"><legend>Visibilidade do perfil</legend>
                <label className="radio-option"><input type="radio" name="visibility" value="MEMBERS" defaultChecked={perfil.visibility !== 'PRIVATE'} /> Visível para membros</label>
                <small className="visibility-help">Qualquer membro aprovado pode abrir seu perfil ao selecionar seu nome.</small>
                <label className="radio-option"><input type="radio" name="visibility" value="PRIVATE" defaultChecked={perfil.visibility === 'PRIVATE'} /> Privado — somente você</label>
                <small className="visibility-help">Seu perfil não será exibido a outros membros.</small>
            </fieldset>
            <label className="field"><span>Interesses</span><input name="interests" defaultValue={perfil.interests.join(', ')} /></label>
            <button className="button" type="submit">Salvar alterações</button>
            {saved && <p className="form-success" role="status">Perfil atualizado.</p>}
        </form>
    </main>;
}

export function PaginaSobreMembro() {
    return <main className="content-width page-stack"><IntroducaoPagina eyebrow="NOSSA COMUNIDADE" title="Um espaço para adultos autistas se encontrarem." text="O Super TEAM promove acolhimento, autonomia e troca de experiências em Presidente Prudente e região." /><section className="member-about-band"><div><p className="eyebrow">PRESENCIAL E ONLINE</p><h2>Convivência construída em conjunto.</h2><p>Encontros quinzenais, conversas mediadas e uma comunidade online para compartilhar interesses e experiências com respeito aos limites individuais.</p><Link to="/eventos" className="button">Ver próximos encontros</Link></div><img className="community-poster" src={communityPoster} alt="Cartaz da comunidade Super TEAM de autistas adultos de Presidente Prudente" /></section></main>;
}