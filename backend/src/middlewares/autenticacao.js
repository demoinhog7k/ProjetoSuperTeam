import {
    COOKIE_SESSAO,
    criarTokenSessao,
    interpretarCookies,
    opcoesCookieSessao,
    verificarTokenSessao
} from '../dominio/seguranca.js';

export function exigirCabecalhoMutacao(req, res, next) {
    if (req.get('X-Requested-With') !== 'XMLHttpRequest') {
        res.status(403).json({ error: 'Requisição não autorizada.' });
        return;
    }
    next();
}

export function exigirPerfil(perfil) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Entre com uma conta aprovada para continuar.' });
            return;
        }
        if (req.user.perfil !== perfil) {
            res.status(403).json({ error: 'Você não tem permissão para esta ação.' });
            return;
        }
        next();
    };
}

export function exigirUsuario(req, res, next) {
    if (!req.user) {
        res.status(401).json({ error: 'Entre com uma conta aprovada para continuar.' });
        return;
    }
    next();
}

export function middlewareSessao(pool) {
    return async (req, res, next) => {
        try {
            const token = interpretarCookies(req.headers.cookie).get(COOKIE_SESSAO);
            if (!token) {
                next();
                return;
            }
            const idUsuario = verificarTokenSessao(token);
            if (!idUsuario) {
                res.clearCookie(COOKIE_SESSAO, opcoesCookieSessao());
                next();
                return;
            }

            const [rows] = await pool.execute(
                `SELECT id_usuario, nome, nome_social, email, papel, status_conta, email_verificado
                 FROM usuario
                 WHERE id_usuario = ? LIMIT 1`,
                [idUsuario]
            );
            const usuario = rows[0];
            if (!usuario || usuario.status_conta !== 'ATIVO' || Number(usuario.email_verificado) !== 1
                || !['MEMBRO', 'ADMIN'].includes(usuario.papel)) {
                res.clearCookie(COOKIE_SESSAO, opcoesCookieSessao());
                next();
                return;
            }

            req.user = {
                ...usuario,
                perfil: usuario.papel === 'ADMIN' ? 'ADM' : 'MEMBRO',
                status: usuario.status_conta
            };
            res.cookie(COOKIE_SESSAO, criarTokenSessao(usuario.id_usuario), opcoesCookieSessao());
            next();
        } catch (erro) {
            next(erro);
        }
    };
}
