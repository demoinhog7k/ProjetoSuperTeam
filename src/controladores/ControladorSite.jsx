import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { solicitarApi } from '../modelos/clienteApi.js';
import { limparRepositorio, repository, substituirConversas, substituirRepositorio } from '../modelos/repositorioSite.js';

const ContextoSite = createContext(null);
const perfilVazio = {
    name: '',
    city: '',
    biography: '',
    visibility: 'MEMBERS',
    interests: [],
    profilePhoto: ''
};

export function ProvedorSite({ children: filhos }) {
    const navigate = useNavigate();
    const [conta, definirConta] = useState(null);
    const [perfil, definirPerfil] = useState(perfilVazio);
    const [notice, definirAviso] = useState(null);
    const [dataVersion, setDataVersion] = useState(0);
    const [unreadEventCount, setUnreadEventCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
    const [activeConversation, setActiveConversation] = useState(null);
    const [estaCarregando, setIsLoading] = useState(true);

    const notificar = (mensagem, tom = 'success') => definirAviso({ message: mensagem, tone: tom, id: Date.now() });

    const aplicarDadosIniciais = (dados) => {
        substituirRepositorio(dados.repository);
        definirConta(dados.account);
        definirPerfil(dados.profile || perfilVazio);
        setUnreadEventCount(Number(dados.repository.unreadEventCount) || 0);
        setNotifications(dados.repository.notifications || []);
        setUnreadNotificationCount(Number(dados.repository.unreadNotificationCount) || 0);
        setActiveConversation((current) => (
            dados.repository.conversations.some((item) => item.id === current)
                ? current
                : dados.repository.conversations[0]?.id ?? null
        ));
        setDataVersion((version) => version + 1);
    };

    const atualizarDados = async () => {
        const dados = await solicitarApi('/api/bootstrap');
        aplicarDadosIniciais(dados);
        return dados;
    };

    const atualizarConversas = useCallback(async () => {
        const resultado = await solicitarApi('/api/conversations');
        const houveAlteracao = substituirConversas(resultado.conversations);
        if (!houveAlteracao) return resultado;
        setActiveConversation((current) => (
            resultado.conversations.some((item) => item.id === current)
                ? current
                : resultado.conversations[0]?.id ?? null
        ));
        setDataVersion((version) => version + 1);
        return resultado;
    }, []);

    useEffect(() => {
        let mounted = true;
        solicitarApi('/api/bootstrap')
            .then((dados) => {
                if (mounted) aplicarDadosIniciais(dados);
            })
            .catch((erro) => {
                limparRepositorio();
                if (mounted) notificar(erro.message, 'error');
            })
            .finally(() => {
                if (mounted) setIsLoading(false);
            });
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        if (!conta || conta.role !== 'MEMBER') {
            setUnreadEventCount(0);
            setNotifications([]);
            setUnreadNotificationCount(0);
            return undefined;
        }
        let active = true;
        const temporizador = window.setInterval(async () => {
            try {
                const resultado = await solicitarApi('/api/notifications');
                if (active) {
                    setNotifications(resultado.notifications || []);
                    setUnreadNotificationCount(Number(resultado.unreadCount) || 0);
                    setUnreadEventCount(Number(resultado.unreadEventCount) || 0);
                }
            } catch (erro) {
                if (active) console.error('Falha ao atualizar notificações:', erro);
            }
        }, 30_000);
        return () => {
            active = false;
            window.clearInterval(temporizador);
        };
    }, [conta?.id, conta?.role]);

    const atualizarNotificacoes = async () => {
        const resultado = await solicitarApi('/api/notifications');
        setNotifications(resultado.notifications || []);
        setUnreadNotificationCount(Number(resultado.unreadCount) || 0);
        setUnreadEventCount(Number(resultado.unreadEventCount) || 0);
        return resultado;
    };

    const marcarNotificacaoLida = async (identificador) => {
        const notificacao = notifications.find((item) => item.id === identificador);
        if (notificacao?.read) return true;
        try {
            await solicitarApi(`/api/notifications/${encodeURIComponent(identificador)}/read`, {
                method: 'POST',
                body: {}
            });
            setNotifications((current) => current.map((item) => (
                item.id === identificador ? { ...item, read: true } : item
            )));
            setUnreadNotificationCount((current) => Math.max(0, current - 1));
            return true;
        } catch (erro) {
            if (erro.status === 409 && erro.verificationPending) {
                return {
                    verificationPending: true,
                    email: erro.email || dados.email,
                    expiresInSeconds: Number(erro.expiresInSeconds || 0),
                    resendAfterSeconds: Number(erro.resendAfterSeconds || 0),
                    remainingResends: Number(erro.remainingResends || 0)
                };
            }
            notificar(erro.message, 'error');
            return false;
        }
    };

    const alterarDados = async (caminho, metodoHttp, corpo, successMessage, refreshData = true) => {
        try {
            const resultado = await solicitarApi(caminho, { method: metodoHttp, body: corpo });
            if (refreshData) await atualizarDados();
            if (successMessage) notificar(successMessage);
            return resultado ?? true;
        } catch (erro) {
            notificar(erro.message, 'error');
            return false;
        }
    };

    const entrar = async (email, senha, caminhoRetorno = null) => {
        try {
            const resultado = await solicitarApi('/api/auth/login', {
                method: 'POST',
                body: { email: email, password: senha }
            });
            await atualizarDados();
            navigate(caminhoRetorno || (resultado.account.role === 'ADMIN' ? '/admin' : '/membro'));
            return true;
        } catch (erro) {
            notificar(erro.message, 'error');
            return false;
        }
    };

    const voltarAoInicio = () => {
        const ehAdministrador = conta?.role === 'ADMIN';
        navigate(ehAdministrador ? '/admin' : '/');
        notificar(ehAdministrador
            ? 'Você voltou ao painel administrativo.'
            : 'Você voltou ao início. A sessão permanece ativa por até 8 horas.');
    };

    const sair = async () => {
        const resultado = await alterarDados('/api/auth/logout', 'POST', undefined, null, false);
        if (!resultado) return false;
        definirConta(null);
        definirPerfil(perfilVazio);
        limparRepositorio();
        setActiveConversation(null);
        setUnreadEventCount(0);
        setNotifications([]);
        setUnreadNotificationCount(0);
        setDataVersion((version) => version + 1);
        navigate('/');
        notificar('Sessão encerrada neste dispositivo.');
        return true;
    };

    const solicitarVerificacaoCandidatura = async (dados) => {
        const formData = new FormData();
        for (const [chave, valor] of Object.entries(dados)) {
            if (valor !== undefined && valor !== null) formData.append(chave, valor);
        }
        try {
            const resultado = await solicitarApi('/api/applications/verification/request', { method: 'POST', body: formData });
            if (resultado.alreadyVerified) {
                if (!resultado.protocol) throw new Error('A candidatura foi registrada, mas o sistema não retornou o protocolo.');
                notificar('E-mail já confirmado pelo chat de ajuda. Sua candidatura foi registrada.');
                navigate(`/cadastro/confirmacao/${encodeURIComponent(resultado.protocol)}`);
            }
            return resultado;
        } catch (erro) {
            notificar(erro.message, 'error');
            return false;
        }
    };

    const confirmarVerificacaoCandidatura = async (email, pin) => {
        try {
            const resultado = await solicitarApi('/api/applications/verification/confirm', {
                method: 'POST',
                body: { email: email, pin }
            });
            notificar('E-mail confirmado. Sua candidatura foi registrada.');
            navigate(`/cadastro/confirmacao/${encodeURIComponent(resultado.protocol)}`);
            return resultado;
        } catch (erro) {
            notificar(erro.message, 'error');
            return false;
        }
    };

    const reenviarVerificacaoCandidatura = async (email) => {
        try {
            return await solicitarApi('/api/applications/verification/resend', {
                method: 'POST',
                body: { email: email }
            });
        } catch (erro) {
            notificar(erro.message, 'error');
            return false;
        }
    };

    const decidirCandidatura = async (identificador, decisao, justificativa = '') => {
        if (['UNDER_REVIEW', 'FORWARDED'].includes(decisao)) {
            return alterarDados(`/api/admin/applications/${identificador}/status`, 'POST', { status: decisao }, 'Status de análise atualizado.');
        }
        const resultado = await alterarDados(
            `/api/admin/applications/${identificador}/decision`,
            'POST',
            { decision: decisao, rationale: justificativa },
            decisao === 'APPROVED' ? 'Membro aprovado e laudo removido.' : 'Candidatura recusada e laudo removido.'
        );
        if (resultado?.documentDeletionPending) {
            notificar('A decisão foi salva, mas o arquivo não pôde ser apagado agora. Ele ficou na fila de descarte para nova tentativa.', 'warning');
        }
        if (resultado?.emailPending) {
            notificar('A decisão foi salva, mas o e-mail está pendente. Configure o SMTP e confira a fila de e-mails.', 'warning');
        }
        return resultado;
    };

    const adicionarDiscussao = async (dados) => {
        const resultado = await alterarDados('/api/discussions', 'POST', {
            ...dados,
            categoryId: dados.categoryId || dados.category
        }, 'Discussão publicada.');
        if (resultado && resultado.id) navigate('/comunidade');
        return resultado;
    };

    const criarCategoriaDiscussao = (nome) => alterarDados(
        '/api/discussion-categories',
        'POST',
        { name: nome },
        'Categoria de discussão criada.'
    );

    const atualizarDiscussao = (identificador, alteracoes) => alterarDados(
        `/api/discussions/${identificador}`,
        'PATCH',
        alteracoes,
        'Discussão atualizada.'
    );

    const removerDiscussao = async (identificador) => {
        const resultado = await alterarDados(`/api/discussions/${identificador}`, 'DELETE', undefined, 'Discussão removida.');
        if (resultado) navigate('/comunidade');
        return resultado;
    };

    const adicionarRespostaDiscussao = (identificador, corpo, parentResponseId = null) => alterarDados(
        `/api/discussions/${identificador}/responses`,
        'POST',
        { body: corpo, parentResponseId },
        'Resposta publicada.'
    );

    const alternarReacaoRespostaDiscussao = async (idDiscussao, responseId) => {
        const resultado = await alterarDados(`/api/discussions/${idDiscussao}/responses/${responseId}/reaction`, 'POST', {}, null);
        return resultado === false ? null : Boolean(resultado.active);
    };

    const alternarReacaoDiscussao = (idDiscussao, tipo) => alterarDados(
        `/api/discussions/${idDiscussao}/vote`,
        'POST',
        { type: tipo },
        null
    );

    const criarDenuncia = (denuncia) => {
        const formulario = new FormData();
        for (const [chave, valor] of Object.entries(denuncia)) {
            if (valor !== undefined && valor !== null) formulario.append(chave, valor);
        }
        return alterarDados('/api/reports', 'POST', formulario, 'Denúncia enviada para análise.');
    };

    const moderarDenuncia = async (identificador, decisao) => {
        const resultado = await alterarDados(
            `/api/admin/reports/${identificador}/decision`,
            'POST',
            { decision: decisao },
            'Decisão registrada; os envolvidos serão informados.'
        );
        if (resultado?.emailPending) {
            notificar('A decisão foi registrada e as notificações foram salvas, mas alguns e-mails aguardam envio. Confira a configuração SMTP.', 'warning');
        }
        return resultado;
    };

    const criarConversa = async (idMembro) => {
        const resultado = await alterarDados('/api/conversations', 'POST', { memberId: idMembro }, null);
        if (!resultado) return false;
        if (resultado.status === 'ACCEPTED' && resultado.id) {
            setActiveConversation(resultado.id);
            notificar('Conversa aberta.');
        } else if (resultado.status === 'PENDING') {
            notificar('Pedido de conversa enviado. A outra pessoa precisa autorizar as mensagens.', 'info');
        } else if (resultado.status === 'INCOMING') {
            notificar('Essa pessoa já pediu para conversar com você. Confira suas notificações.', 'info');
        }
        return resultado;
    };

    const responderSolicitacaoConversa = async (idConversa, decisao) => {
        const resultado = await alterarDados(
            `/api/conversations/${idConversa}/request-decision`,
            'POST',
            { decision: decisao },
            decisao === 'ACCEPTED' ? 'Pedido de conversa aceito.' : 'Pedido de conversa recusado.'
        );
        if (resultado?.conversationId) setActiveConversation(resultado.conversationId);
        return resultado;
    };

    const adicionarComentarioArtigo = (idArtigo, corpo, parentCommentId = null) => alterarDados(
        `/api/articles/${idArtigo}/comments`,
        'POST',
        { body: corpo, parentCommentId },
        'Comentário publicado.'
    );

    const alternarReacaoComentarioArtigo = async (idArtigo, idComentario) => {
        const resultado = await alterarDados(`/api/articles/${idArtigo}/comments/${idComentario}/reaction`, 'POST', {}, null);
        return resultado === false ? null : Boolean(resultado.active);
    };

    const alternarReacaoArtigo = async (idArtigo, tipo = 'LIKE') => {
        const resultado = await alterarDados(`/api/articles/${idArtigo}/reactions`, 'POST', { type: tipo }, null);
        return resultado === false ? null : Boolean(resultado.active);
    };

    const alternarArtigoSalvo = async (idArtigo) => {
        const resultado = await alterarDados(`/api/articles/${idArtigo}/saved`, 'POST', {}, null);
        return resultado === false ? null : Boolean(resultado.saved);
    };

    const criarArtigo = (dados) => alterarDados('/api/articles', 'POST', dados, 'Rascunho salvo.');

    const criarCategoriaArtigo = (nome) => alterarDados(
        '/api/admin/article-categories',
        'POST',
        { name: nome },
        'Categoria editorial criada.'
    );

    const criarCategoriaEvento = (nome) => alterarDados(
        '/api/admin/event-categories',
        'POST',
        { name: nome },
        'Categoria de evento criada.'
    );

    const atualizarArtigo = (identificador, alteracoes) => alterarDados(
        `/api/articles/${identificador}`,
        'PATCH',
        alteracoes,
        'Artigo atualizado.'
    );

    const definirStatusArtigo = (identificador, situacao) => alterarDados(
        `/api/articles/${identificador}/status`,
        'POST',
        { status: situacao },
        situacao === 'PUBLISHED' ? 'Artigo publicado.' : situacao === 'ARCHIVED' ? 'Artigo arquivado.' : 'Rascunho atualizado.'
    );

    const removerArtigo = async (identificador) => {
        const resultado = await alterarDados(
            `/api/articles/${identificador}`,
            'DELETE',
            undefined,
            'Artigo excluído.'
        );
        if (resultado?.documentDeletionPending) {
            notificar('O artigo foi excluído, mas algumas imagens ficaram na fila de descarte para nova tentativa.', 'warning');
        }
        return resultado;
    };

    const adicionarRespostaEditorial = (idArtigo, corpo) => alterarDados(
        `/api/articles/${idArtigo}/comments`,
        'POST',
        { body: corpo },
        'Resposta institucional publicada.'
    );

    const inscreverEvento = async (identificador) => {
        const resultado = await alterarDados(`/api/events/${identificador}/registrations`, 'POST', {}, null);
        if (!resultado) return false;
        notificar(
            resultado.status === 'PENDING' ? 'Pedido enviado. Aguarde a aprovação do administrador.'
                : 'Inscrição confirmada.',
            resultado.status === 'PENDING' ? 'info' : 'success'
        );
        return resultado.status;
    };

    const decidirInscricaoEvento = (idEvento, idInscricao, decisao) => alterarDados(
        `/api/admin/events/${idEvento}/registrations/${idInscricao}/decision`,
        'POST',
        { decision: decisao },
        decisao === 'APPROVED' ? 'Participação aprovada.' : 'Solicitação de participação recusada.'
    );

    const cancelarInscricaoEvento = (identificador) => alterarDados(
        `/api/events/${identificador}/registrations`,
        'DELETE',
        undefined,
        'Inscrição cancelada.'
    );

    const marcarNotificacoesEventosLidas = () => alterarDados(
        '/api/events/notifications/read',
        'POST',
        {},
        null
    );

    const marcarNotificacoesLidas = () => alterarDados('/api/notifications/read', 'POST', {}, null);

    const criarEvento = (evento) => alterarDados('/api/events', 'POST', evento, 'Encontro criado.');

    const removerEvento = (identificador) => alterarDados(
        `/api/events/${identificador}`,
        'DELETE',
        undefined,
        'Evento excluído.'
    );

    const atualizarEvento = (identificador, evento) => alterarDados(
        `/api/events/${identificador}`,
        'PATCH',
        evento,
        'Encontro atualizado.'
    );

    const definirStatusEvento = (identificador, situacao) => alterarDados(
        `/api/events/${identificador}/status`,
        'PATCH',
        { status: situacao },
        situacao === 'COMPLETED' ? 'Encontro marcado como realizado.' : situacao === 'CANCELLED' ? 'Encontro cancelado.' : 'Encontro reativado.'
    );

    const definirStatusMembro = (identificador, situacao) => alterarDados(
        `/api/admin/members/${identificador}/status`,
        'PATCH',
        { status: situacao },
        situacao === 'ACTIVE' ? 'Conta reativada.' : situacao === 'SUSPENDED' ? 'Conta suspensa.' : 'Conta encerrada.'
    );

    const enviarMensagem = async (corpo) => {
        if (!activeConversation || !corpo.trim()) return false;
        return alterarDados(
            `/api/conversations/${activeConversation}/messages`,
            'POST',
            { body: corpo.trim() },
            null
        );
    };

    const editarMensagem = (conversaId, mensagemId, corpo) => alterarDados(
        `/api/conversations/${conversaId}/messages/${mensagemId}`,
        'PATCH',
        { body: corpo.trim() },
        null
    );

    const removerMensagem = (conversaId, mensagemId) => alterarDados(
        `/api/conversations/${conversaId}/messages/${mensagemId}`,
        'DELETE',
        undefined,
        null
    );

    const atualizarPerfil = async (alteracoes) => {
        const { profilePhoto, ...alteracoesPerfil } = alteracoes;
        const resultado = await alterarDados('/api/profile', 'PUT', alteracoesPerfil, 'Perfil atualizado.');
        return Boolean(resultado);
    };

    const atualizarFotoPerfil = async (arquivo) => {
        const corpo = arquivo ? new FormData() : undefined;
        if (arquivo) corpo.append('profilePhoto', arquivo);
        const resultado = await alterarDados(
            '/api/profile/photo',
            arquivo ? 'POST' : 'DELETE',
            corpo,
            arquivo ? 'Foto de perfil atualizada.' : 'Foto de perfil removida.'
        );
        if (resultado?.documentDeletionPending) {
            notificar('A foto foi removida do perfil, mas o arquivo ficou na fila de descarte para nova tentativa.', 'warning');
        }
        return Boolean(resultado);
    };

    const valor = useMemo(() => ({
        account: conta,
        profile: perfil,
        notice,
        dismissNotice: () => definirAviso(null),
        dataVersion,
        isLoading: estaCarregando,
        unreadEventCount,
        notifications,
        unreadNotificationCount,
        atualizarDados,
        atualizarConversas,
        atualizarNotificacoes,
        marcarNotificacaoLida,
        marcarNotificacoesLidas,
        repository,
        activeConversation,
        setActiveConversation,
        entrar,
        voltarAoInicio,
        sair,
        solicitarVerificacaoCandidatura,
        confirmarVerificacaoCandidatura,
        reenviarVerificacaoCandidatura,
        decidirCandidatura,
        adicionarDiscussao,
        criarCategoriaDiscussao,
        atualizarDiscussao,
        removerDiscussao,
        adicionarRespostaDiscussao,
        alternarReacaoRespostaDiscussao,
        alternarReacaoDiscussao,
        criarDenuncia,
        moderarDenuncia,
        criarConversa,
        responderSolicitacaoConversa,
        adicionarComentarioArtigo,
        alternarReacaoComentarioArtigo,
        alternarReacaoArtigo,
        alternarArtigoSalvo,
        criarArtigo,
        criarCategoriaArtigo,
        atualizarArtigo,
        definirStatusArtigo,
        removerArtigo,
        adicionarRespostaEditorial,
        inscreverEvento,
        decidirInscricaoEvento,
        cancelarInscricaoEvento,
        marcarNotificacoesEventosLidas,
        criarEvento,
        criarCategoriaEvento,
        removerEvento,
        atualizarEvento,
        definirStatusEvento,
        definirStatusMembro,
        enviarMensagem,
        editarMensagem,
        removerMensagem,
        atualizarPerfil,
        atualizarFotoPerfil,
        notificar
    }), [conta, perfil, notice, dataVersion, estaCarregando, unreadEventCount,
        notifications, unreadNotificationCount, activeConversation, atualizarConversas]);

    return <ContextoSite.Provider value={valor}>{filhos}</ContextoSite.Provider>;
}

export function usarControladorSite() {
    const context = useContext(ContextoSite);
    if (!context) throw new Error('usarControladorSite deve ser usado dentro de ProvedorSite.');
    return context;
}
