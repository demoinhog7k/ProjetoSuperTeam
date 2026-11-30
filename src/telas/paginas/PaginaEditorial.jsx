import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usarControladorSite } from '../../controladores/ControladorSite.jsx';
import { solicitarApi } from '../../modelos/clienteApi.js';
import { AvisoInformativo, IntroducaoPagina } from '../componentes/EstruturaSite.jsx';
import { EditorTextoFormatado } from '../componentes/EditorTextoFormatado.jsx';
import { CarrosselCategorias } from '../componentes/CarrosselCategorias.jsx';

export function PaginaEditorial() {
    const { account: conta, repository, dataVersion, criarArtigo, criarCategoriaArtigo, atualizarArtigo, definirStatusArtigo, adicionarRespostaEditorial, notificar } = usarControladorSite();
    const [erro, definirErro] = useState('');
    const [editingArticleId, setEditingArticleId] = useState(null);
    const [reply, setReply] = useState('');
    const [corpo, setBody] = useState('');
    const [urlImagemCapa, setCoverImageUrl] = useState('');
    const [editingBody, setEditingBody] = useState('');
    const [editingCoverImageUrl, setEditingCoverImageUrl] = useState('');
    const [editingCoverError, setEditingCoverError] = useState('');
    const [novaCategoria, setNewCategory] = useState('');
    const [categoryError, setCategoryError] = useState('');
    const [coverError, setCoverError] = useState('');
    const artigos = repository.articles.filter((artigo) => artigo.status !== 'REMOVED').slice();
    const artigoEmEdicao = artigos.find((artigo) => artigo.id === editingArticleId);
    const categories = repository.articleCategories || [];

    const criarRascunho = async (evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        const titulo = `${dados.get('title')}`.trim();
        const resumo = `${dados.get('summary')}`.trim();
        const corpoArtigo = corpo.trim();
        if (titulo.length < 5 || !resumo || corpoArtigo.length < 20) {
            definirErro('Use um título claro, um resumo e pelo menos 20 caracteres no conteúdo.');
            return;
        }
        const created = await criarArtigo({ title: titulo, summary: resumo, body: corpoArtigo, categoryId: dados.get('category'), coverImageUrl: urlImagemCapa });
        if (!created) return;
        evento.currentTarget.reset();
        setBody('');
        setCoverImageUrl('');
        definirErro('');
    };

    const salvarArtigo = async (evento) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        if (!await atualizarArtigo(editingArticleId, { title: `${dados.get('title')}`.trim(), summary: `${dados.get('summary')}`.trim(), categoryId: dados.get('category'), body: editingBody.trim(), coverImageUrl: editingCoverImageUrl })) {
            notificar('Não foi possível atualizar este artigo.', 'error');
            return;
        }
        setEditingArticleId(null);
    };

    const articleForReply = artigos.find((artigo) => artigo.comments?.length) || artigos[0];
    const enviarResposta = async (evento) => {
        evento.preventDefault();
        if (articleForReply && await adicionarRespostaEditorial(articleForReply.id, reply)) setReply('');
    };
    const adicionarCategoria = async (evento) => {
        evento.preventDefault();
        const nome = novaCategoria.trim();
        if (nome.length < 2) {
            setCategoryError('A categoria deve ter pelo menos 2 caracteres.');
            return;
        }
        const resultado = await criarCategoriaArtigo(nome);
        if (resultado) {
            setNewCategory('');
            setCategoryError('');
        }
    };

    return <main className="content-width page-stack editorial-admin">
        <Link className="back-link" to="/admin">← Painel administrativo</Link>
        <IntroducaoPagina eyebrow="CONTEÚDO EDITORIAL" title="Gerenciar publicações" text="Prepare rascunhos, revise e publique conteúdo para o blog da comunidade." action={<Link className="button button-outline" to="/blog">Ver blog</Link>} />
        <AvisoInformativo>Publicações, comentários e decisões são salvos no banco de dados. Acesso restrito a administradores.</AvisoInformativo>
        <div className="editorial-admin-grid">
            <section className="panel">
                <div className="section-heading"><div><h2>Novo artigo</h2><p>Todo conteúdo começa como rascunho.</p></div></div>
                <form className="content-form" onSubmit={criarRascunho}>
                    <label className="field"><span>Título *</span><input name="title" required maxLength="160" placeholder="Escreva um título claro" /></label>
                    <label className="field"><span>Resumo *</span><textarea name="summary" rows="3" required maxLength="300" /></label>
                    <label className="field"><span>Categoria *</span><select name="category" required defaultValue=""><option value="" disabled>Selecione uma categoria</option>{categories.map((categoria) => <option key={categoria}>{categoria}</option>)}</select></label>
                    <CampoImagemCapa value={urlImagemCapa} onChange={setCoverImageUrl} error={coverError} setError={setCoverError} />
                    <EditorTextoFormatado id="new-article-body" name="body" label="Conteúdo *" value={corpo} onChange={setBody} placeholder="Escreva a matéria e use a barra para formatar ou inserir imagens..." />
                    {erro && <p className="form-error" role="alert">{erro}</p>}
                    <button className="button" type="submit">Salvar rascunho</button>
                </form>
            </section>
            <section className="panel">
                <div className="section-heading"><div><h2>Biblioteca editorial</h2><p>{artigos.length} artigos no banco de dados</p></div></div>
                <div className="managed-article-list">{artigos.map((artigo) => <article key={`${artigo.id}-${dataVersion}`}>
                    <div><span className={`status-pill ${artigo.status === 'DRAFT' ? 'status-submitted' : artigo.status === 'PUBLISHED' ? 'status-approved' : 'status-in_review'}`}>{artigo.status === 'DRAFT' ? 'Rascunho' : artigo.status === 'PUBLISHED' ? 'Publicado' : artigo.status === 'ARCHIVED' ? 'Arquivado' : artigo.status}</span><h3>{artigo.title}</h3><p>{artigo.summary}</p></div>
                    <div className="managed-actions"><button className="button button-outline" onClick={() => { setEditingBody(artigo.body); setEditingCoverImageUrl(artigo.coverImageUrl || ''); setEditingCoverError(''); setEditingArticleId(artigo.id); }}>Editar</button>{artigo.status !== 'PUBLISHED' ? <button className="button" onClick={() => definirStatusArtigo(artigo.id, 'PUBLISHED')}>Publicar</button> : <button className="button button-outline" onClick={() => definirStatusArtigo(artigo.id, 'ARCHIVED')}>Arquivar</button>}</div>
                </article>)}</div>
            </section>
        </div>
        <section className="panel category-management"><div className="section-heading"><div><h2>Categorias editoriais</h2><p>Adicione categorias para organizar as publicações.</p></div></div><form className="category-add-form" onSubmit={adicionarCategoria}><label className="field"><span>Nova categoria</span><input value={novaCategoria} onChange={(evento) => { setNewCategory(evento.target.value); setCategoryError(''); }} maxLength="80" required placeholder="Ex.: Saúde e bem-estar" /></label><button className="button" type="submit">Criar categoria</button></form>{categoryError && <p className="form-error" role="alert">{categoryError}</p>}<CarrosselCategorias classe="category-carousel-readonly" itens={categories} rotulo="Categorias editoriais" somenteLeitura /></section>
        <section className="panel"><div className="section-heading"><div><h2>Comentários recentes</h2><p>Respostas oficiais ficam associadas ao artigo selecionado.</p></div></div>{articleForReply ? <><div className="editorial-comment-list">{articleForReply.comments.map((comentario) => <article className="admin-comment" key={comentario.id}><span className="avatar-initials">{comentario.authorId.slice(0, 2).toUpperCase()}</span><div><header><strong>{comentario.authorId}</strong><small>artigo: {articleForReply.title}</small></header><p>{comentario.body}</p></div></article>)}</div><form className="admin-reply-form" onSubmit={enviarResposta}><label className="field"><span>Resposta pública da equipe · {articleForReply.title}</span><textarea rows="2" value={reply} onChange={(evento) => setReply(evento.target.value)} maxLength="2000" required placeholder="Escreva uma resposta acolhedora" /></label><button className="button" type="submit">Responder como Super TEAM</button></form></> : <p className="empty-panel">Crie um artigo antes de publicar uma resposta.</p>}</section>
        {artigoEmEdicao && <div className="modal-backdrop" onMouseDown={(evento) => evento.target === evento.currentTarget && setEditingArticleId(null)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-article-title"><header><div><p className="eyebrow">EDIÇÃO EDITORIAL</p><h2 id="edit-article-title">Editar artigo</h2></div><button className="icon-button" aria-label="Fechar" onClick={() => setEditingArticleId(null)}>×</button></header><form className="content-form" onSubmit={salvarArtigo}><label className="field"><span>Título *</span><input name="title" defaultValue={artigoEmEdicao.title} required maxLength="160" /></label><label className="field"><span>Resumo *</span><textarea name="summary" rows="3" defaultValue={artigoEmEdicao.summary} required maxLength="300" /></label><label className="field"><span>Categoria *</span><select name="category" defaultValue={artigoEmEdicao.categoryId}>{categories.map((categoria) => <option key={categoria}>{categoria}</option>)}</select></label><CampoImagemCapa value={editingCoverImageUrl} onChange={setEditingCoverImageUrl} error={editingCoverError} setError={setEditingCoverError} /><EditorTextoFormatado id="edit-article-body" name="body" label="Conteúdo *" value={editingBody} onChange={setEditingBody} placeholder="Escreva a matéria..." /><div className="managed-actions"><button className="button" type="submit">Salvar alterações</button><button className="button button-outline" type="button" onClick={() => setEditingArticleId(null)}>Cancelar</button></div></form></section></div>}
    </main>;
}

function CampoImagemCapa({ value: valor, onChange: aoAlterar, error: erro, setError: definirErro }) {
    const [uploading, setUploading] = useState(false);
    const enviarImagemCapa = async (evento) => {
        const arquivo = evento.target.files?.[0];
        evento.target.value = '';
        if (!arquivo) return;
        const formData = new FormData();
        formData.append('image', arquivo);
        setUploading(true);
        definirErro('');
        try {
            const resultado = await solicitarApi('/api/content-images', { method: 'POST', body: formData });
            aoAlterar(resultado.url);
        } catch (uploadError) {
            definirErro(uploadError.message);
        } finally {
            setUploading(false);
        }
    };

    return <label className="field"><span>Imagem de capa</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={enviarImagemCapa} disabled={uploading} /><small>{uploading ? 'Enviando imagem...' : 'JPG, PNG ou WEBP · até 5 MB'}</small>{valor && <div className="cover-image-preview"><img src={valor} alt="Prévia da capa do artigo" /><button className="text-button danger-text" type="button" onClick={() => aoAlterar('')}>Remover capa</button></div>}{erro && <small className="form-error" role="alert">{erro}</small>}</label>;
}