import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EditorTextoFormatado } from './EditorTextoFormatado.jsx';

export function LinhaComentariosPublicos({ comments: comentarios, onReply: aoResponder, onReaction: aoReagir, onReport: aoDenunciar, currentAccountId: idContaAtual, somenteLeitura = false }) {
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyBody, setReplyBody] = useState('');
    const [reporting, setReporting] = useState(null);

    const enviarResposta = async (evento, parentId) => {
        evento.preventDefault();
        if (!replyBody.trim()) return;
        if (await aoResponder(replyBody, parentId)) {
            setReplyingTo(null);
            setReplyBody('');
        }
    };

    const submitReport = async (evento, comentario) => {
        evento.preventDefault();
        const dados = new FormData(evento.currentTarget);
        const resultado = await aoDenunciar(comentario.id, dados.get('reason'), dados.get('details'));
        if (resultado) setReporting(null);
    };

    const renderComment = (comentario, depth = 0) => {
        const filhos = comentarios.filter((item) => Number(item.parentCommentId) === Number(comentario.id));
        const idAutor = Number(comentario.authorAccountId);
        const ehProprioComentario = Number(idContaAtual) > 0 && idAutor === Number(idContaAtual);
        const caminhoPerfilAutor = idAutor > 0
            ? idAutor === Number(idContaAtual) ? '/perfil' : `/membros/${idAutor}`
            : null;
        const avatarAutor = <span className="avatar-initials">{(comentario.authorId || 'M').slice(0, 2).toUpperCase()}</span>;
        const nomeAutor = caminhoPerfilAutor
            ? <Link className="member-name-link" to={caminhoPerfilAutor}>{comentario.authorId}</Link>
            : comentario.authorId;
        return <article id={`comentario-${comentario.id}`} className="comment-item public-comment-item" key={comentario.id} style={{ '--comment-depth': Math.min(depth, 3) }}>
            {caminhoPerfilAutor
                ? <Link className="comment-author-avatar" to={caminhoPerfilAutor} aria-label={`Ver perfil de ${comentario.authorId}`}>{avatarAutor}</Link>
                : avatarAutor}
            <div className="public-comment-content">
                <header><strong>{nomeAutor}</strong><small>{new Date(comentario.createdAt).toLocaleString('pt-BR')}</small></header>
                <div className="rich-text-output" dangerouslySetInnerHTML={{ __html: comentario.body }} />
                {!somenteLeitura && <>
                    <div className="public-comment-actions">
                        <button className={comentario.likedByMe ? 'active' : ''} aria-pressed={Boolean(comentario.likedByMe)} onClick={() => aoReagir(comentario.id)}>Curtir · {comentario.likes || 0}</button>
                        <button onClick={() => { setReplyingTo(comentario.id); setReplyBody(''); }}>Responder</button>
                        {!ehProprioComentario && !comentario.official && <button onClick={() => setReporting(reporting === comentario.id ? null : comentario.id)}>{reporting === comentario.id ? 'Cancelar denúncia' : 'Denunciar'}</button>}
                    </div>
                    {replyingTo === comentario.id && <form className="inline-comment-form" onSubmit={(evento) => enviarResposta(evento, comentario.id)}><EditorTextoFormatado id={`reply-${comentario.id}`} name="reply" label={`Resposta para ${comentario.authorId}`} value={replyBody} onChange={setReplyBody} placeholder="Escreva uma resposta..." tamanhoMaximo={10000} /><button className="button" type="submit">Publicar resposta</button></form>}
                    {reporting === comentario.id && !ehProprioComentario && !comentario.official && <form className="inline-report-form" onSubmit={(evento) => submitReport(evento, comentario)}><label className="field"><span>Motivo da denúncia</span><select name="reason" required defaultValue=""><option value="" disabled>Selecione um motivo</option><option>Conteúdo ofensivo</option><option>Exposição de informação pessoal</option><option>Spam</option><option>Outro</option></select></label><label className="field"><span>Detalhes (opcional)</span><textarea name="details" maxLength="500" rows="2" /></label><button className="button button-outline" type="submit">Enviar denúncia</button></form>}
                </>}
                {filhos.map((child) => renderComment(child, depth + 1))}
            </div>
        </article>;
    };

    const commentIds = new Set(comentarios.map((comentario) => Number(comentario.id)));
    const roots = comentarios.filter((comentario) => !comentario.parentCommentId || !commentIds.has(Number(comentario.parentCommentId)));
    return <div className="comment-list">{roots.map((comentario) => renderComment(comentario))}</div>;
}
