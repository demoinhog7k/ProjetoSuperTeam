import './configuracao/ambiente.js';
import crypto from 'node:crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { pool, registrarAuditoria } from './infraestrutura/banco.js';
import { emailConfigurado, enviarEmail } from './infraestrutura/correio.js';
import {
    COOKIE_SESSAO,
    gerarHashSenha,
    gerarHashCodigo,
    criarTokenSessao,
    interpretarCookies,
    opcoesCookieSessao,
    senhaForte,
    validarConfiguracaoSessao,
    verificarSenha,
    verificarHashCodigo
} from './dominio/seguranca.js';
import {
    exigirCabecalhoMutacao,
    exigirPerfil,
    exigirUsuario,
    middlewareSessao
} from './middlewares/autenticacao.js';
import { tratamentoErrosApi } from './middlewares/tratamentoErrosApi.js';
import { linkAcessoEventoVisivel } from './dominio/politicaAcessoEvento.js';
import { sanitizarTextoFormatado } from './dominio/textoFormatado.js';
import { calcularIdade, interpretarDataNascimento } from './dominio/dataNascimento.js';
import {
    excluirArquivo,
    garantirPastaArmazenamento,
    abrirArquivo,
    chaveArmazenamentoImagemConteudoPorMime,
    chaveArmazenamentoPorMime,
    chaveArmazenamentoFotoPerfilPorMime,
    armazenarArquivo,
    validarImagemConteudo,
    validarConteudoArquivo,
    validarFotoPerfil
} from './infraestrutura/armazenamento.js';

const app = express();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024, files: 1 }
});
const profileUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 1024 * 1024, files: 1 }
});
const contentImageUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});
const limitadorLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas tentativas de acesso. Aguarde alguns minutos e tente novamente.' }
});
const limitadorVerificacaoCandidatura = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas tentativas de verificação. Aguarde e tente novamente.' }
});

app.disable('x-powered-by');
app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    next();
});
app.use(express.json({ limit: '2mb' }));
app.use(middlewareSessao(pool));

const api = express.Router();
const URL_IBGE_ESTADOS = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome';
const URL_IBGE_MUNICIPIOS = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados';
const DURACAO_CACHE_LOCALIDADES_MS = 24 * 60 * 60 * 1000;
const LIMITE_CATEGORIAS_POR_ESCOPO = 50;
let cacheEstados = null;
const cacheMunicipiosPorUF = new Map();

async function consultarIBGE(url) {
    let resposta;
    try {
        resposta = await fetch(url, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(15_000)
        });
    } catch (erro) {
        throw erroHttp(503, 'Não foi possível consultar o catálogo de localidades do IBGE.');
    }
    if (!resposta.ok) throw erroHttp(503, `O IBGE respondeu com HTTP ${resposta.status}.`);
    const dados = await resposta.json();
    if (!Array.isArray(dados)) throw erroHttp(503, 'O IBGE retornou uma lista de localidades inválida.');
    return dados;
}

async function buscarEstadosIBGE() {
    if (cacheEstados && cacheEstados.expiraEm > Date.now()) return cacheEstados.dados;
    const dados = await consultarIBGE(URL_IBGE_ESTADOS);
    if (dados.length !== 27 || dados.some((estado) => !/^[A-Z]{2}$/.test(estado.sigla) || !estado.nome)) {
        throw erroHttp(503, 'O IBGE retornou uma lista de estados inválida.');
    }
    const estados = dados.map((estado) => ({ uf: estado.sigla, name: estado.nome }));
    cacheEstados = { dados: estados, expiraEm: Date.now() + DURACAO_CACHE_LOCALIDADES_MS };
    return estados;
}

async function buscarMunicipiosIBGE(uf) {
    const cache = cacheMunicipiosPorUF.get(uf);
    if (cache && cache.expiraEm > Date.now()) return cache.dados;
    const dados = await consultarIBGE(`${URL_IBGE_MUNICIPIOS}/${encodeURIComponent(uf)}/municipios?orderBy=nome`);
    if (dados.length === 0 || dados.some((municipio) => typeof municipio.nome !== 'string' || !municipio.nome.trim())) {
        throw erroHttp(503, `O IBGE retornou uma lista inválida para ${uf}.`);
    }
    const municipios = dados.map((municipio) => municipio.nome);
    cacheMunicipiosPorUF.set(uf, { dados: municipios, expiraEm: Date.now() + DURACAO_CACHE_LOCALIDADES_MS });
    return municipios;
}

api.get('/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
});

api.post('/content-images', exigirCabecalhoMutacao, exigirUsuario, contentImageUpload.single('image'), async (req, res) => {
    if (!req.file) throw erroHttp(422, 'Selecione uma imagem JPG, PNG ou WEBP.');
    validarImagemConteudo(req.file.buffer, req.file.mimetype);
    const chaveArmazenamento = chaveArmazenamentoImagemConteudoPorMime(req.file.mimetype);
    await armazenarArquivo(chaveArmazenamento, req.file.buffer);
    res.status(201).json({ url: `/api/content-images/${chaveArmazenamento}` });
});

api.get('/content-images/:storageKey', exigirUsuario, async (req, res) => {
    const chaveArmazenamento = String(req.params.storageKey || '');
    const match = /^conteudo-[a-f0-9]{48}\.(jpg|png|webp)$/.exec(chaveArmazenamento);
    if (!match) throw erroHttp(404, 'Imagem não encontrada.');
    const conteudoBinario = await abrirArquivo(chaveArmazenamento);
    const tipoMime = match[1] === 'jpg' ? 'image/jpeg' : `image/${match[1]}`;
    res.setHeader('Content-Type', tipoMime);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(conteudoBinario);
});

api.get('/reference/states', async (_req, res) => {
    res.json({ states: await buscarEstadosIBGE() });
});

api.get('/reference/municipalities', async (req, res) => {
    const uf = String(req.query.uf || '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(uf)) throw erroHttp(422, 'Selecione uma UF válida.');
    const estados = await buscarEstadosIBGE();
    if (!estados.some((estado) => estado.uf === uf)) throw erroHttp(422, 'A UF selecionada não existe.');
    res.json({ municipalities: await buscarMunicipiosIBGE(uf) });
});

api.get('/article-categories', exigirUsuario, async (_req, res) => {
    const [rows] = await pool.query("SELECT nome FROM categoria WHERE escopo = 'ARTIGO' ORDER BY nome");
    res.json({ categories: rows.map((row) => row.nome) });
});

api.post('/admin/article-categories', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const nome = exigirTexto(req.body?.name, 2, 80, 'Nome da categoria');
    exigirNomeCategoriaPermitido('ARTIGO', nome);
    await exigirEspacoCategoria('ARTIGO', nome);
    try {
        await pool.execute("INSERT INTO categoria (escopo, nome) VALUES ('ARTIGO', ?)", [nome]);
    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') throw erroHttp(409, 'Já existe uma categoria com esse nome.');
        throw erro;
    }
    await registrarAuditoria(pool, req.user.id_usuario, 'CATEGORIA_ARTIGO_CRIADA', 'CATEGORIA', null, { nome: nome });
    res.status(201).json({ name: nome });
});

api.get('/event-categories', exigirUsuario, async (_req, res) => {
    res.json({ categories: await buscarCategoriasEvento() });
});

api.post('/admin/event-categories', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const nome = exigirTexto(req.body?.name, 2, 80, 'Nome da categoria');
    exigirNomeCategoriaPermitido('EVENTO', nome);
    await exigirEspacoCategoria('EVENTO', nome);
    try {
        await pool.execute("INSERT INTO categoria (escopo, nome) VALUES ('EVENTO', ?)", [nome]);
    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') throw erroHttp(409, 'Já existe uma categoria de evento com esse nome.');
        throw erro;
    }
    await registrarAuditoria(pool, req.user.id_usuario, 'CATEGORIA_EVENTO_CRIADA', 'CATEGORIA', null, { nome });
    res.status(201).json({ name: nome });
});

api.post('/discussion-categories', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const nome = exigirTexto(req.body?.name, 2, 80, 'Nome da categoria');
    exigirNomeCategoriaPermitido('DISCUSSAO', nome);
    await exigirEspacoCategoria('DISCUSSAO', nome);
    try {
        await pool.execute("INSERT INTO categoria (escopo, nome) VALUES ('DISCUSSAO', ?)", [nome]);
    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') throw erroHttp(409, 'Já existe uma categoria de discussão com esse nome.');
        throw erro;
    }
    res.status(201).json({ name: nome });
});

api.get('/bootstrap', async (req, res) => {
    res.json(await lerDadosIniciais(req.user || null));
});

api.post('/auth/login', limitadorLogin, exigirCabecalhoMutacao, async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const senha = String(req.body?.password || '');
    if (!email || !senha || email.length > 180) {
        res.status(422).json({ error: 'Informe um e-mail e uma senha válidos.' });
        return;
    }

    const [rows] = await pool.execute(
        `SELECT id_usuario, nome, nome_social, email, papel, status_conta, email_verificado, senha_hash
         FROM usuario WHERE email = ? LIMIT 1`,
        [email]
    );
    const usuario = rows[0];
    if (usuario) {
        const [controles] = await pool.execute(
            'SELECT tentativas_falhas, bloqueada FROM controle_tentativa_login WHERE email = ? LIMIT 1',
            [email]
        );
        if (Number(controles[0]?.bloqueada) === 1) {
            res.status(423).json({ error: 'A conta foi protegida após 3 tentativas inválidas. Redefina sua senha pelo link enviado ao e-mail cadastrado.' });
            return;
        }
    }
    if (!usuario || !(await verificarSenha(senha, usuario.senha_hash))) {
        if (usuario) {
            const conexao = await pool.getConnection();
            let bloqueada = false;
            try {
                await conexao.beginTransaction();
                await conexao.execute(
                    'INSERT IGNORE INTO controle_tentativa_login (email, tentativas_falhas, bloqueada) VALUES (?, 0, 0)',
                    [email]
                );
                const [controles] = await conexao.execute(
                    'SELECT tentativas_falhas, bloqueada FROM controle_tentativa_login WHERE email = ? FOR UPDATE',
                    [email]
                );
                const tentativas = Number(controles[0].tentativas_falhas) + 1;
                bloqueada = tentativas >= 3;
                await conexao.execute(
                    'UPDATE controle_tentativa_login SET tentativas_falhas = ?, bloqueada = ? WHERE email = ?',
                    [tentativas, bloqueada ? 1 : 0, email]
                );
                if (bloqueada && usuario.status_conta === 'ATIVO' && usuario.email_verificado
                    && ['MEMBRO', 'ADMIN'].includes(usuario.papel)) {
                    const token = crypto.randomBytes(32).toString('hex');
                    await conexao.execute(
                        `INSERT INTO token_redefinicao_senha (id_usuario, hash_token, expira_em)
                         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))`,
                        [usuario.id_usuario, gerarHashCodigo(token)]
                    );
                    await enfileirarEmail(
                        conexao,
                        email,
                        'Alerta de segurança — Super TEAM',
                        `Detectamos 3 tentativas de acesso com senha incorreta. Por segurança, o acesso foi bloqueado até a troca de senha. Se foi você, redefina sua senha em ${urlAplicacao(`/redefinir-senha?token=${encodeURIComponent(token)}`)}. Se não reconhece a tentativa, ignore esta mensagem e entre em contato com a equipe.`
                    );
                }
                await conexao.commit();
            } catch (erro) {
                await conexao.rollback();
                throw erro;
            } finally {
                conexao.release();
            }
            if (bloqueada) {
                processarFilaEmail().catch((erro) => console.error('Falha ao enviar alerta de tentativa de login:', erro));
                res.status(423).json({ error: '3 tentativas inválidas. A conta foi bloqueada e enviamos instruções para redefinir a senha ao e-mail cadastrado.' });
                return;
            }
        }
        res.status(401).json({ error: 'E-mail ou senha incorretos.' });
        return;
    }
    if (Number(usuario.email_verificado) !== 1) {
        res.status(403).json({ error: 'Confirme seu e-mail antes de entrar.' });
        return;
    }
    if (usuario.status_conta !== 'ATIVO' || !['MEMBRO', 'ADMIN'].includes(usuario.papel)) {
        const mensagens = {
            PENDENTE: 'Sua candidatura ainda aguarda análise.',
            SUSPENSO: 'Esta conta está suspensa. Entre em contato com a equipe.',
            BANIDO: 'Esta conta foi encerrada e não pode acessar a área privada.'
        };
        res.status(403).json({ error: mensagens[usuario.status_conta] || 'Acesso não liberado para esta conta.' });
        return;
    }

    await pool.execute('DELETE FROM controle_tentativa_login WHERE email = ?', [email]);
    const token = criarTokenSessao(usuario.id_usuario);
    res.cookie(COOKIE_SESSAO, token, opcoesCookieSessao());
    res.json({ account: dadosConta(usuario) });
});

api.get('/auth/session', exigirUsuario, async (req, res) => {
    res.json({ account: dadosConta(req.user) });
});

api.post('/auth/logout', exigirCabecalhoMutacao, async (req, res) => {
    res.clearCookie(COOKIE_SESSAO, opcoesCookieSessao());
    res.status(204).end();
});

api.post('/auth/password-reset/request', limitadorVerificacaoCandidatura, exigirCabecalhoMutacao, async (req, res) => {
    if (!emailConfigurado()) throw erroHttp(503, 'O envio de e-mail não está configurado no backend.');
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) throw erroHttp(422, 'Informe um endereço de e-mail válido.');
    const [usuarios] = await pool.execute(
        `SELECT id_usuario FROM usuario
         WHERE email = ? AND email_verificado = 1 AND status_conta = 'ATIVO'
           AND papel IN ('MEMBRO', 'ADMIN') LIMIT 1`,
        [email]
    );
    if (usuarios[0]) {
        const token = crypto.randomBytes(32).toString('hex');
        await pool.execute(
            `INSERT INTO token_redefinicao_senha (id_usuario, hash_token, expira_em)
             VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))`,
            [usuarios[0].id_usuario, gerarHashCodigo(token)]
        );
        await pool.execute(
            'INSERT INTO fila_tarefa (tipo, payload) VALUES (\'ENVIAR_EMAIL\', ?)',
            [JSON.stringify({
                destinatario: email,
                assunto: 'Redefinição de senha — Super TEAM',
                corpo: `Recebemos um pedido para alterar a senha da sua conta Super TEAM. Para continuar, acesse ${urlAplicacao(`/redefinir-senha?token=${encodeURIComponent(token)}`)}. O link expira em 1 hora. Se você não solicitou a alteração, ignore este e-mail.`
            })]
        );
        processarFilaEmail().catch((erro) => console.error('Falha ao enviar link de redefinição:', erro));
    }
    res.json({ message: 'Se o e-mail estiver associado a uma conta aprovada, enviaremos um link para redefinir a senha.' });
});

api.post('/auth/password-reset/confirm', limitadorVerificacaoCandidatura, exigirCabecalhoMutacao, async (req, res) => {
    const token = String(req.body?.token || '');
    const senha = String(req.body?.password || '');
    if (!/^[a-f0-9]{64}$/.test(token)) throw erroHttp(422, 'O link de redefinição é inválido ou expirou.');
    if (!senhaForte(senha)) throw erroHttp(422, 'A senha deve ter no mínimo 8 caracteres e incluir letra maiúscula, minúscula, número e caractere especial.');
    const hashSenha = await gerarHashSenha(senha);
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [tokens] = await conexao.execute(
            `SELECT id_token, id_usuario FROM token_redefinicao_senha
             WHERE hash_token = ? AND usado_em IS NULL AND expira_em > NOW() FOR UPDATE`,
            [gerarHashCodigo(token)]
        );
        const registro = tokens[0];
        if (!registro) throw erroHttp(410, 'O link de redefinição é inválido ou expirou. Solicite outro.');
        await conexao.execute('UPDATE usuario SET senha_hash = ? WHERE id_usuario = ?', [hashSenha, registro.id_usuario]);
        await conexao.execute('UPDATE token_redefinicao_senha SET usado_em = NOW() WHERE id_token = ?', [registro.id_token]);
        await conexao.execute('DELETE FROM controle_tentativa_login WHERE email = (SELECT email FROM usuario WHERE id_usuario = ?)', [registro.id_usuario]);
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
    res.json({ message: 'Senha alterada com sucesso.' });
});

api.post('/support/verification/request', limitadorVerificacaoCandidatura, exigirCabecalhoMutacao, async (req, res) => {
    if (!emailConfigurado()) throw erroHttp(503, 'O envio de e-mail não está configurado no backend.');
    const nome = exigirTexto(req.body?.name, 2, 150, 'Nome');
    const email = String(req.body?.email || '').trim().toLowerCase();
    const assunto = exigirTexto(req.body?.subject, 2, 160, 'Assunto');
    const mensagem = exigirTexto(req.body?.message, 2, 3000, 'Mensagem');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) throw erroHttp(422, 'Informe um e-mail válido.');
    const codigo = String(crypto.randomInt(100000, 1000000));
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [insercao] = await conexao.execute(
            `INSERT INTO solicitacao_ajuda (nome, email, assunto, hash_verificacao, expira_em)
             VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
            [nome, email, assunto, gerarHashCodigo(codigo)]
        );
        await conexao.execute(
            'INSERT INTO mensagem_ajuda (id_solicitacao, remetente, conteudo) VALUES (?, \'USUARIO\', ?)',
            [insercao.insertId, mensagem]
        );
        await conexao.execute(
            'INSERT INTO fila_tarefa (tipo, payload) VALUES (\'ENVIAR_EMAIL\', ?)',
            [JSON.stringify({
                destinatario: email,
                assunto: 'Código para falar com a equipe — Super TEAM',
                corpo: `Seu código de confirmação é ${codigo}. Ele expira em 10 minutos. Se você não solicitou contato, ignore esta mensagem.`
            })]
        );
        await conexao.commit();
        processarFilaEmail().catch((erro) => console.error('Falha ao enviar código do chat de ajuda:', erro));
        res.status(202).json({ id: Number(insercao.insertId) });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/support/verification/confirm', limitadorVerificacaoCandidatura, exigirCabecalhoMutacao, async (req, res) => {
    const id = idPositivo(String(req.body?.id || ''));
    const email = String(req.body?.email || '').trim().toLowerCase();
    const codigo = String(req.body?.code || '');
    const conexao = await pool.getConnection();
    let tokenAcesso;
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            `SELECT hash_verificacao, assunto, expira_em > NOW() AS ativo
             FROM solicitacao_ajuda WHERE id_solicitacao = ? AND email = ? AND verificado = 0 FOR UPDATE`,
            [id, email]
        );
        const pedido = rows[0];
        if (!pedido || Number(pedido.ativo) !== 1 || !verificarHashCodigo(codigo, pedido.hash_verificacao)) {
            throw erroHttp(422, 'O código é inválido ou expirou. Solicite um novo contato.');
        }
        tokenAcesso = crypto.randomBytes(32).toString('hex');
        await conexao.execute(
            `UPDATE solicitacao_ajuda SET verificado = 1, hash_verificacao = NULL,
                hash_acesso = ?, email_verificado_em = NOW(), atualizado_em = NOW()
             WHERE id_solicitacao = ?`,
            [gerarHashCodigo(tokenAcesso), id]
        );
        const [mensagens] = await conexao.execute(
            `SELECT conteudo FROM mensagem_ajuda
             WHERE id_solicitacao = ? AND remetente = 'USUARIO' ORDER BY id_mensagem LIMIT 1`,
            [id]
        );
        const destinatario = process.env.SUPPORT_EMAIL || process.env.SMTP_FROM || process.env.SMTP_USER;
        await conexao.execute(
            'INSERT INTO fila_tarefa (tipo, payload) VALUES (\'ENVIAR_EMAIL\', ?)',
            [JSON.stringify({
                destinatario,
                assunto: `Nova solicitação de ajuda #${id} — Super TEAM`,
                corpo: `Nova solicitação confirmada de ${email}.\nAssunto: ${pedido.assunto}\n\n${mensagens[0]?.conteudo || ''}\n\nAcesse a gestão da comunidade > Chat de ajuda para responder.`
            })]
        );
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
    processarFilaEmail().catch((erro) => console.error('Falha ao notificar a equipe sobre contato:', erro));
    res.json({ accessToken: tokenAcesso });
});

api.get('/support/requests/:requestId', async (req, res) => {
    const id = idPositivo(req.params.requestId);
    const email = String(req.get('X-Support-Email') || '').trim().toLowerCase();
    const token = String(req.get('X-Support-Token') || '');
    if (!/^[a-f0-9]{64}$/.test(token)) throw erroHttp(403, 'A confirmação deste contato expirou. Envie uma nova solicitação.');
    const [tickets] = await pool.execute(
        `SELECT id_solicitacao, status FROM solicitacao_ajuda
         WHERE id_solicitacao = ? AND email = ? AND verificado = 1 AND hash_acesso = ?`,
        [id, email, gerarHashCodigo(token)]
    );
    if (!tickets[0]) throw erroHttp(403, 'A confirmação deste contato expirou. Envie uma nova solicitação.');
    const [mensagens] = await pool.execute(
        `SELECT id_mensagem, remetente, conteudo, data_criacao
         FROM mensagem_ajuda WHERE id_solicitacao = ? ORDER BY id_mensagem`,
        [id]
    );
    res.json({ status: tickets[0].status, messages: mensagens.map((item) => ({
        id: Number(item.id_mensagem), sender: item.remetente, message: item.conteudo,
        createdAt: converterParaDataIso(item.data_criacao)
    })) });
});

api.post('/support/requests/:requestId/messages', limitadorVerificacaoCandidatura, exigirCabecalhoMutacao, async (req, res) => {
    const id = idPositivo(req.params.requestId);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const token = String(req.body?.accessToken || '');
    const mensagem = exigirTexto(req.body?.message, 1, 3000, 'Mensagem');
    const [rows] = await pool.execute(
        `SELECT id_solicitacao FROM solicitacao_ajuda
         WHERE id_solicitacao = ? AND email = ? AND verificado = 1 AND status = 'ABERTA' AND hash_acesso = ?`,
        [id, email, gerarHashCodigo(token)]
    );
    if (!rows[0]) throw erroHttp(409, 'Esta conversa foi finalizada ou a confirmação expirou.');
    await pool.execute(
        'INSERT INTO mensagem_ajuda (id_solicitacao, remetente, conteudo) VALUES (?, \'USUARIO\', ?)',
        [id, mensagem]
    );
    await pool.execute(
        'UPDATE solicitacao_ajuda SET atualizado_em = NOW() WHERE id_solicitacao = ?',
        [id]
    );
    await pool.execute(
        'INSERT INTO fila_tarefa (tipo, payload) VALUES (\'ENVIAR_EMAIL\', ?)',
        [JSON.stringify({
            destinatario: process.env.SUPPORT_EMAIL || process.env.SMTP_FROM || process.env.SMTP_USER,
            assunto: `Nova mensagem no chat de ajuda #${id} — Super TEAM`,
            corpo: `Nova mensagem de ${email}:\n\n${mensagem}\n\nAcesse a gestão da comunidade > Chat de ajuda para responder.`
        })]
    );
    processarFilaEmail().catch((erro) => console.error('Falha ao notificar mensagem no chat de ajuda:', erro));
    res.status(201).json({ id });
});

api.get('/admin/support-requests', exigirPerfil('ADM'), async (_req, res) => {
    const [rows] = await pool.query(
        `SELECT s.id_solicitacao, s.nome, s.email, s.assunto, s.status, s.atualizado_em,
                (SELECT COUNT(*) FROM mensagem_ajuda m
                 WHERE m.id_solicitacao = s.id_solicitacao
                   AND m.remetente = 'USUARIO' AND m.lida_em IS NULL) AS nao_lidas
         FROM solicitacao_ajuda s WHERE s.verificado = 1
         ORDER BY s.atualizado_em DESC, s.id_solicitacao DESC`
    );
    const requests = rows.map((row) => ({
        id: Number(row.id_solicitacao), name: row.nome, email: row.email,
        subject: row.assunto, status: row.status, unreadCount: Number(row.nao_lidas),
        updatedAt: converterParaDataIso(row.atualizado_em)
    }));
    res.json({
        requests,
        unreadCount: requests.reduce((total, request) => total + request.unreadCount, 0)
    });
});

api.get('/admin/support-requests/:requestId', exigirPerfil('ADM'), async (req, res) => {
    const id = idPositivo(req.params.requestId);
    const [tickets] = await pool.execute(
        `SELECT id_solicitacao, nome, email, assunto, status FROM solicitacao_ajuda
         WHERE id_solicitacao = ? AND verificado = 1`,
        [id]
    );
    const ticket = tickets[0];
    if (!ticket) throw erroHttp(404, 'Solicitação de ajuda não encontrada.');
    const [mensagens] = await pool.execute(
        `SELECT id_mensagem, remetente, conteudo, data_criacao
         FROM mensagem_ajuda WHERE id_solicitacao = ? ORDER BY id_mensagem`,
        [id]
    );
    res.json({ request: {
        id: Number(ticket.id_solicitacao), name: ticket.nome, email: ticket.email, subject: ticket.assunto, status: ticket.status,
        messages: mensagens.map((item) => ({
            id: Number(item.id_mensagem), sender: item.remetente, message: item.conteudo,
            createdAt: converterParaDataIso(item.data_criacao)
        }))
    } });
});

api.post('/admin/support-requests/:requestId/messages', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const id = idPositivo(req.params.requestId);
    const mensagem = exigirTexto(req.body?.message, 1, 3000, 'Mensagem');
    const [tickets] = await pool.execute(
        'SELECT email FROM solicitacao_ajuda WHERE id_solicitacao = ? AND verificado = 1 AND status = \'ABERTA\'',
        [id]
    );
    if (!tickets[0]) throw erroHttp(409, 'Esta conversa não existe ou já foi finalizada.');
    await pool.execute(
        'INSERT INTO mensagem_ajuda (id_solicitacao, remetente, conteudo) VALUES (?, \'ADMIN\', ?)',
        [id, mensagem]
    );
    await pool.execute('UPDATE solicitacao_ajuda SET atualizado_em = NOW() WHERE id_solicitacao = ?', [id]);
    await pool.execute(
        'INSERT INTO fila_tarefa (tipo, payload) VALUES (\'ENVIAR_EMAIL\', ?)',
        [JSON.stringify({
            destinatario: tickets[0].email,
            assunto: 'Resposta da equipe — Chat de ajuda Super TEAM',
            corpo: `A equipe Super TEAM respondeu à sua solicitação #${id}:\n\n${mensagem}\n\nPara continuar a conversa, retorne à página de ajuda neste dispositivo.`
        })]
    );
    processarFilaEmail().catch((erro) => console.error('Falha ao enviar resposta do chat de ajuda:', erro));
    res.status(201).json({ id });
});

api.post('/admin/support-requests/:requestId/read', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const id = idPositivo(req.params.requestId);
    const [tickets] = await pool.execute(
        'SELECT id_solicitacao FROM solicitacao_ajuda WHERE id_solicitacao = ? AND verificado = 1',
        [id]
    );
    if (!tickets[0]) throw erroHttp(404, 'Solicitação de ajuda não encontrada.');
    await pool.execute(
        `UPDATE mensagem_ajuda SET lida_em = NOW()
         WHERE id_solicitacao = ? AND remetente = 'USUARIO' AND lida_em IS NULL`,
        [id]
    );
    res.json({ read: true });
});

api.patch('/admin/support-requests/:requestId/status', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const id = idPositivo(req.params.requestId);
    const status = String(req.body?.status || '');
    if (!['ABERTA', 'FINALIZADA'].includes(status)) throw erroHttp(422, 'Status de conversa inválido.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [tickets] = await conexao.execute(
            'SELECT status FROM solicitacao_ajuda WHERE id_solicitacao = ? AND verificado = 1 FOR UPDATE',
            [id]
        );
        if (!tickets[0]) throw erroHttp(404, 'Solicitação de ajuda não encontrada.');
        await conexao.execute(
            `UPDATE solicitacao_ajuda SET status = ?,
                finalizada_em = IF(? = 'FINALIZADA', COALESCE(finalizada_em, NOW()), NULL),
                atualizado_em = NOW()
             WHERE id_solicitacao = ?`,
            [status, status, id]
        );
        if (status !== tickets[0].status) {
            await conexao.execute(
                `INSERT INTO mensagem_ajuda (id_solicitacao, remetente, conteudo)
                 VALUES (?, 'SISTEMA', ?)`,
                [id, status === 'FINALIZADA'
                    ? 'A equipe finalizou esta conversa. Você não poderá enviar novas mensagens. Para solicitar ajuda novamente, inicie um novo atendimento.'
                    : 'A equipe reabriu esta conversa. Agora você pode enviar novas mensagens.']
            );
        }
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
    res.json({ id, status });
});

api.delete('/admin/support-requests/:requestId', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const id = idPositivo(req.params.requestId);
    const [resultado] = await pool.execute(
        'DELETE FROM solicitacao_ajuda WHERE id_solicitacao = ? AND verificado = 1',
        [id]
    );
    if (!resultado.affectedRows) throw erroHttp(404, 'Solicitação de ajuda não encontrada.');
    res.status(204).end();
});

api.patch('/admin/support-requests/:requestId/messages/:messageId', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const requestId = idPositivo(req.params.requestId);
    const messageId = idPositivo(req.params.messageId);
    const mensagem = exigirTexto(req.body?.message, 1, 3000, 'Mensagem');
    const [resultado] = await pool.execute(
        `UPDATE mensagem_ajuda SET conteudo = ?
         WHERE id_mensagem = ? AND id_solicitacao = ? AND remetente = 'ADMIN'`,
        [mensagem, messageId, requestId]
    );
    if (!resultado.affectedRows) {
        const [rows] = await pool.execute(
            `SELECT id_mensagem FROM mensagem_ajuda
             WHERE id_mensagem = ? AND id_solicitacao = ? AND remetente = 'ADMIN'`,
            [messageId, requestId]
        );
        if (!rows[0]) throw erroHttp(404, 'Mensagem administrativa não encontrada.');
    }
    res.json({ id: messageId });
});

api.delete('/admin/support-requests/:requestId/messages/:messageId', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const requestId = idPositivo(req.params.requestId);
    const messageId = idPositivo(req.params.messageId);
    const [resultado] = await pool.execute(
        `DELETE FROM mensagem_ajuda
         WHERE id_mensagem = ? AND id_solicitacao = ? AND remetente = 'ADMIN'`,
        [messageId, requestId]
    );
    if (!resultado.affectedRows) throw erroHttp(404, 'Mensagem administrativa não encontrada.');
    res.status(204).end();
});

function codificarEstadoVerificacao(codigo, reenvios, proximoReenvio, tentativas) {
    return `${gerarHashCodigo(codigo)}:${reenvios}:${proximoReenvio}:${tentativas}`;
}

function decodificarEstadoVerificacao(token) {
    const [hash, reenvios, proximoReenvio, tentativas] = String(token || '').split(':');
    if (!/^[a-f0-9]{64}$/.test(hash || '')
        || !/^\d+$/.test(reenvios || '')
        || !/^\d+$/.test(proximoReenvio || '')
        || !/^\d+$/.test(tentativas || '')) return null;
    return {
        hash,
        reenvios: Number(reenvios),
        proximoReenvio: Number(proximoReenvio),
        tentativas: Number(tentativas)
    };
}

api.post('/applications/verification/request', limitadorVerificacaoCandidatura, exigirCabecalhoMutacao, upload.single('clinicalDocument'), async (req, res) => {
    if (!emailConfigurado()) {
        throw erroHttp(503, 'A verificação por e-mail ainda não está configurada. Defina um provedor SMTP no backend/.env.');
    }
    const primeiroNome = exigirTexto(req.body?.firstName, 1, 100, 'Nome');
    const sobrenome = exigirTexto(req.body?.lastName, 1, 100, 'Sobrenome');
    const email = String(req.body?.email || '').trim().toLowerCase();
    const senha = String(req.body?.password || '');
    const dataNascimentoTexto = String(req.body?.birthDate || '').trim();
    const genero = String(req.body?.gender || '').trim();
    const cidade = exigirTexto(req.body?.city, 2, 100, 'Cidade');
    const uf = exigirTexto(req.body?.uf, 2, 2, 'Estado').toUpperCase();
    const nivelSuporte = nivelSuporteParaBanco(req.body?.supportLevel);
    if (!/^[A-Z]{2}$/.test(uf)) throw erroHttp(422, 'Selecione um estado válido.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) {
        throw erroHttp(422, 'Informe um endereço de e-mail válido.');
    }
    if (!senhaForte(senha)) {
        throw erroHttp(422, 'A senha deve ter no mínimo 8 caracteres e incluir letra maiúscula, minúscula, número e caractere especial.');
    }
    if (!['HOMEM', 'MULHER', 'OUTRO', 'NAO_INFORMADO'].includes(genero)) {
        throw erroHttp(422, 'Selecione uma opção de gênero válida.');
    }
    const dataNascimento = interpretarDataNascimento(dataNascimentoTexto);
    if (!dataNascimento) {
        throw erroHttp(422, 'Informe uma data de nascimento válida.');
    }
    const idade = calcularIdade(dataNascimento);
    if (idade < 16) {
        throw erroHttp(422, 'A comunidade recebe candidaturas a partir de 16 anos.');
    }
    if (idade > 120) throw erroHttp(422, 'Informe uma data de nascimento válida.');
    if (req.body?.consent !== 'on') throw erroHttp(422, 'É necessário confirmar a leitura do aviso de privacidade.');
    if (!req.file) throw erroHttp(422, 'Selecione um laudo em PDF, JPG ou PNG.');
    validarConteudoArquivo(req.file.buffer, req.file.mimetype);

    const municipios = await buscarMunicipiosIBGE(uf);
    if (!municipios.includes(cidade)) throw erroHttp(422, 'Selecione uma cidade da lista do estado escolhido.');
    const faixaEtaria = faixaEtariaCandidatura(idade);
    const hashSenha = await gerarHashSenha(senha);
    const chaveArmazenamento = chaveArmazenamentoPorMime(req.file.mimetype);
    await armazenarArquivo(chaveArmazenamento, req.file.buffer);
    const conexao = await pool.getConnection();
    let committed = false;
    try {
        await conexao.beginTransaction();
        const [usuariosExistentes] = await conexao.execute(
            `SELECT id_usuario, email_verificado, token_verificacao,
                    token_expira_em > NOW() AS verificacao_ativa,
                    GREATEST(0, TIMESTAMPDIFF(SECOND, NOW(), token_expira_em)) AS expira_em_segundos
             FROM usuario WHERE email = ? FOR UPDATE`,
            [email]
        );
        const usuarioExistente = usuariosExistentes[0];
        const [verificacoesAjuda] = await conexao.execute(
            `SELECT EXISTS(
                SELECT 1 FROM solicitacao_ajuda
                WHERE email = ? AND verificado = 1
                  AND email_verificado_em >= DATE_SUB(NOW(), INTERVAL 30 MINUTE)
             ) AS email_verificado`,
            [email]
        );
        const emailJaVerificado = Number(verificacoesAjuda[0].email_verificado) === 1;
        if (usuarioExistente && Number(usuarioExistente.email_verificado) === 1) {
            throw erroHttp(409, 'Este e-mail já possui uma conta ou uma verificação ativa.');
        }
        if (usuarioExistente && Number(usuarioExistente.verificacao_ativa) === 1 && !emailJaVerificado) {
            const estado = decodificarEstadoVerificacao(usuarioExistente.token_verificacao);
            const agora = Math.floor(Date.now() / 1000);
            const erro = erroHttp(409, 'Já existe uma verificação ativa para este e-mail. Use o código enviado ou solicite um novo código.');
            erro.detalhes = {
                verificationPending: true,
                email,
                expiresInSeconds: Number(usuarioExistente.expira_em_segundos || 0),
                resendAfterSeconds: estado ? Math.max(0, estado.proximoReenvio - agora) : 0,
                remainingResends: estado ? Math.max(0, 3 - estado.reenvios) : 0
            };
            throw erro;
        }
        if (usuarioExistente) {
            const [laudosAntigos] = await conexao.execute(
                'SELECT chave_armazenamento FROM laudo_comprobatorio WHERE id_usuario = ?',
                [usuarioExistente.id_usuario]
            );
            for (const laudo of laudosAntigos) await enfileirarExclusaoArquivo(conexao, laudo.chave_armazenamento);
            await conexao.execute('DELETE FROM usuario WHERE id_usuario = ?', [usuarioExistente.id_usuario]);
        }

        const nomeCompleto = `${primeiroNome} ${sobrenome}`.trim();
        const pin = emailJaVerificado ? null : String(crypto.randomInt(100000, 1000000));
        const estadoVerificacao = emailJaVerificado
            ? null
            : codificarEstadoVerificacao(pin, 0, Math.floor(Date.now() / 1000) + 30, 0);
        const [resultadoUsuario] = await conexao.execute(
            `INSERT INTO usuario
                (nome, email, senha_hash, papel, status_conta, email_verificado, token_verificacao, token_expira_em)
             VALUES (?, ?, ?, 'CANDIDATO', 'PENDENTE', ?, ?, IF(? = 1, NULL, DATE_ADD(NOW(), INTERVAL 10 MINUTE)))`,
            [nomeCompleto, email, hashSenha, emailJaVerificado ? 1 : 0, estadoVerificacao, emailJaVerificado ? 1 : 0]
        );
        const idUsuario = resultadoUsuario.insertId;
        await conexao.execute(
            `INSERT INTO perfil_membro (id_usuario, faixa_etaria, data_nascimento, genero, cidade, uf, nivel_suporte)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [idUsuario, faixaEtaria, dataNascimentoTexto, genero, cidade, uf, nivelSuporte]
        );
        const protocolo = `ST-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
        const [resultadoCandidatura] = await conexao.execute(
            'INSERT INTO candidatura (id_usuario, protocolo) VALUES (?, ?)',
            [idUsuario, protocolo]
        );
        const nomeArquivo = String(req.file.originalname || 'laudo').split(/[\\/]/).pop().slice(0, 255);
        await conexao.execute(
            `INSERT INTO laudo_comprobatorio
                (id_candidatura, id_usuario, nome_arquivo, chave_armazenamento, tipo_mime, consentimento_lgpd)
             VALUES (?, ?, ?, ?, ?, 1)`,
            [resultadoCandidatura.insertId, idUsuario, nomeArquivo, chaveArmazenamento, req.file.mimetype]
        );
        await conexao.execute(
            'INSERT INTO registro_auditoria (acao, entidade_afetada, id_entidade_afetada, detalhes) VALUES (?, ?, ?, ?)',
            ['CANDIDATURA_CRIADA_PARA_VERIFICACAO', 'CANDIDATURA', resultadoCandidatura.insertId, JSON.stringify({ protocolo })]
        );
        if (emailJaVerificado) {
            await registrarAuditoria(conexao, null, 'CANDIDATURA_SUBMETIDA', 'CANDIDATURA', idUsuario, {
                protocolo,
                emailVerificado: true,
                confirmadoNoChatDeAjuda: true
            });
            await enfileirarEmail(
                conexao,
                email,
                'Candidatura recebida — Super TEAM',
                `Olá, ${nomeCompleto}.\n\nSua candidatura foi registrada com o protocolo ${protocolo} e será analisada pela equipe. Você receberá outro e-mail quando houver uma decisão.\n\nEquipe Super TEAM`
            );
        } else {
            await enviarEmail({
                to: email,
                subject: 'Código de verificação — Super TEAM',
                text: `Seu código de verificação é ${pin}. Ele expira em 10 minutos.\n\nTambém é possível abrir ${urlAplicacao('/cadastro/verificar')} para informar seu e-mail e o código.\n\nSe você não solicitou este cadastro, ignore esta mensagem.`
            });
        }
        await conexao.commit();
        committed = true;
        res.status(202).json({
            email,
            alreadyVerified: emailJaVerificado,
            protocol: emailJaVerificado ? protocolo : undefined,
            expiresInSeconds: emailJaVerificado ? 0 : 600,
            resendAfterSeconds: emailJaVerificado ? 0 : 30,
            remainingResends: emailJaVerificado ? 0 : 3
        });
    } catch (erro) {
        if (!committed) await conexao.rollback();
        if (!committed) {
            try {
                await excluirArquivo(chaveArmazenamento);
            } catch (cleanupError) {
                console.error('Falha ao remover laudo de uma verificação de e-mail não persistida:', cleanupError);
            }
        }
        if (erro.code === 'ER_DUP_ENTRY') throw erroHttp(409, 'Este e-mail já possui uma conta ou verificação ativa.');
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/applications/verification/resend', limitadorVerificacaoCandidatura, exigirCabecalhoMutacao, async (req, res) => {
    if (!emailConfigurado()) throw erroHttp(503, 'O envio de e-mail não está configurado no backend/.env.');
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 180) throw erroHttp(422, 'Informe um e-mail válido.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            `SELECT id_usuario, email_verificado, token_verificacao, token_expira_em > NOW() AS ativo
             FROM usuario WHERE email = ? FOR UPDATE`,
            [email]
        );
        const usuario = rows[0];
        if (!usuario || Number(usuario.email_verificado) === 1) throw erroHttp(410, 'Não há uma verificação ativa para este e-mail.');
        if (Number(usuario.ativo) !== 1) {
            const [laudos] = await conexao.execute(
                'SELECT chave_armazenamento FROM laudo_comprobatorio WHERE id_usuario = ?',
                [usuario.id_usuario]
            );
            for (const laudo of laudos) await enfileirarExclusaoArquivo(conexao, laudo.chave_armazenamento);
            await conexao.execute('DELETE FROM usuario WHERE id_usuario = ?', [usuario.id_usuario]);
            await conexao.commit();
            res.status(410).json({ error: 'O código expirou. Inicie novamente a candidatura.' });
            return;
        }
        const estado = decodificarEstadoVerificacao(usuario.token_verificacao);
        if (!estado) throw erroHttp(410, 'A verificação não está mais disponível. Inicie novamente a candidatura.');
        if (estado.proximoReenvio > Math.floor(Date.now() / 1000)) throw erroHttp(429, 'Aguarde 30 segundos antes de pedir outro código.');
        if (estado.reenvios >= 3) throw erroHttp(429, 'Você já usou os 3 reenvios permitidos.');
        const pin = String(crypto.randomInt(100000, 1000000));
        const novoEstado = codificarEstadoVerificacao(
            pin,
            estado.reenvios + 1,
            Math.floor(Date.now() / 1000) + 30,
            0
        );
        await conexao.execute(
            'UPDATE usuario SET token_verificacao = ? WHERE id_usuario = ?',
            [novoEstado, usuario.id_usuario]
        );
        await enviarEmail({
            to: email,
            subject: 'Novo código de verificação — Super TEAM',
            text: `Seu novo código de verificação é ${pin}. Ele expira no horário original da solicitação.\n\nAbra ${urlAplicacao('/cadastro/verificar')} para informar seu e-mail e o código.`
        });
        await conexao.commit();
        res.json({ remainingResends: 2 - estado.reenvios, resendAfterSeconds: 30 });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/applications/verification/confirm', limitadorVerificacaoCandidatura, exigirCabecalhoMutacao, async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const pin = String(req.body?.pin || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(pin)) {
        throw erroHttp(422, 'Informe o e-mail e o código de 6 dígitos.');
    }
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            `SELECT id_usuario, email, nome, email_verificado, token_verificacao,
                    token_expira_em > NOW() AS ativo
             FROM usuario WHERE email = ? FOR UPDATE`,
            [email]
        );
        const usuario = rows[0];
        if (!usuario || Number(usuario.email_verificado) === 1) throw erroHttp(404, 'Não há uma verificação ativa para este e-mail.');
        if (Number(usuario.ativo) !== 1) {
            const [laudos] = await conexao.execute(
                'SELECT chave_armazenamento FROM laudo_comprobatorio WHERE id_usuario = ?',
                [usuario.id_usuario]
            );
            for (const laudo of laudos) await enfileirarExclusaoArquivo(conexao, laudo.chave_armazenamento);
            await conexao.execute('DELETE FROM usuario WHERE id_usuario = ?', [usuario.id_usuario]);
            await conexao.commit();
            res.status(410).json({ error: 'O código expirou. Inicie novamente a candidatura.' });
            return;
        }
        const estado = decodificarEstadoVerificacao(usuario.token_verificacao);
        if (!estado) throw erroHttp(410, 'A verificação não está mais disponível. Inicie novamente a candidatura.');
        if (estado.tentativas >= 5) throw erroHttp(429, 'Limite de tentativas atingido. Inicie novamente a candidatura.');
        if (!verificarHashCodigo(pin, estado.hash)) {
            const novoEstado = `${estado.hash}:${estado.reenvios}:${estado.proximoReenvio}:${estado.tentativas + 1}`;
            await conexao.execute(
                'UPDATE usuario SET token_verificacao = ? WHERE id_usuario = ?',
                [novoEstado, usuario.id_usuario]
            );
            await conexao.commit();
            res.status(422).json({ error: 'Código incorreto. Confira o e-mail e tente novamente.' });
            return;
        }

        await conexao.execute(
            'UPDATE usuario SET email_verificado = 1, token_verificacao = NULL, token_expira_em = NULL WHERE id_usuario = ?',
            [usuario.id_usuario]
        );
        const [candidaturas] = await conexao.execute(
            'SELECT id_candidatura, protocolo FROM candidatura WHERE id_usuario = ? ORDER BY id_candidatura DESC LIMIT 1',
            [usuario.id_usuario]
        );
        const candidatura = candidaturas[0];
        if (!candidatura) throw erroHttp(500, 'A candidatura não foi criada corretamente.');
        await registrarAuditoria(conexao, null, 'CANDIDATURA_SUBMETIDA', 'CANDIDATURA', usuario.id_usuario, {
            protocolo: candidatura.protocolo,
            emailVerificado: true
        });
        await enfileirarEmail(
            conexao,
            usuario.email,
            'Candidatura recebida — Super TEAM',
            `Olá, ${usuario.nome}.\n\nSua candidatura foi registrada com o protocolo ${candidatura.protocolo} e será analisada pela equipe. Você receberá outro e-mail quando houver uma decisão.\n\nEquipe Super TEAM`
        );
        await conexao.commit();
        res.status(201).json({ protocol: candidatura.protocolo, status: 'SUBMITTED' });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/applications', exigirCabecalhoMutacao, async (_req, _res) => {
    throw erroHttp(410, 'Confirme o e-mail para concluir a candidatura.');
});

api.get('/applications/:protocol', async (req, res) => {
    const protocol = String(req.params.protocol || '');
    const [rows] = await pool.execute(
        'SELECT protocolo, status FROM candidatura WHERE protocolo = ? LIMIT 1',
        [protocol]
    );
    const candidatura = rows[0];
    if (!candidatura) {
        res.status(404).json({ error: 'Candidatura não encontrada.' });
        return;
    }
    res.json({
        protocol: candidatura.protocolo,
        status: statusCandidaturaParaInterface(candidatura.status)
    });
});

api.post('/admin/applications/:userId/status', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idUsuario = idPositivo(req.params.userId);
    const situacao = String(req.body?.status || '');
    const statusMap = { UNDER_REVIEW: 'EM_ANALISE', FORWARDED: 'ENCAMINHADA' };
    if (!statusMap[situacao]) {
        res.status(422).json({ error: 'Status de análise inválido.' });
        return;
    }

    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            'SELECT status FROM candidatura WHERE id_usuario = ? FOR UPDATE',
            [idUsuario]
        );
        const candidatura = rows[0];
        if (!candidatura || !['SUBMETIDA', 'EM_ANALISE', 'ENCAMINHADA'].includes(candidatura.status)) {
            throw erroHttp(409, 'Esta candidatura não está mais aguardando análise.');
        }
        await conexao.execute(
            'UPDATE candidatura SET status = ?, id_admin_revisor = ? WHERE id_usuario = ?',
            [statusMap[situacao], req.user.id_usuario, idUsuario]
        );
        await registrarAuditoria(conexao, req.user.id_usuario, `CANDIDATURA_${situacao}`, 'CANDIDATURA', idUsuario);
        await conexao.commit();
        res.json({ status: situacao });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/admin/applications/:userId/decision', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idUsuario = idPositivo(req.params.userId);
    const decisao = String(req.body?.decision || '');
    const justificativa = String(req.body?.rationale || '').trim();
    if (!['APPROVED', 'REJECTED'].includes(decisao)) {
        res.status(422).json({ error: 'Decisão inválida.' });
        return;
    }
    if (justificativa.length < 5) throw erroHttp(422, 'Informe o motivo da decisão com pelo menos 5 caracteres.');

    const conexao = await pool.getConnection();
    let chaveArmazenamento = null;
    let emailQueueId = null;
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            `SELECT c.id_candidatura, c.protocolo, c.status, l.chave_armazenamento,
                    u.email, u.nome
             FROM candidatura c
             JOIN usuario u ON u.id_usuario = c.id_usuario
             LEFT JOIN laudo_comprobatorio l ON l.id_candidatura = c.id_candidatura
             WHERE c.id_usuario = ? AND u.status_conta = 'PENDENTE' AND u.email_verificado = 1
             ORDER BY c.id_candidatura DESC LIMIT 1
             FOR UPDATE`,
            [idUsuario]
        );
        const candidatura = rows[0];
        if (!candidatura || !['SUBMETIDA', 'EM_ANALISE', 'ENCAMINHADA'].includes(candidatura.status)) {
            throw erroHttp(409, 'Esta candidatura não está mais aguardando análise.');
        }
        if (candidatura.chave_armazenamento) {
            chaveArmazenamento = candidatura.chave_armazenamento;
            await enfileirarExclusaoArquivo(conexao, chaveArmazenamento);
            await conexao.execute('DELETE FROM laudo_comprobatorio WHERE id_candidatura = ?', [candidatura.id_candidatura]);
        }

        const approved = decisao === 'APPROVED';
        const nome = candidatura.nome;
        emailQueueId = await enfileirarEmail(
            conexao,
            candidatura.email,
            approved ? 'Resultado da candidatura — Super TEAM' : 'Atualização da candidatura — Super TEAM',
            `Olá, ${nome}.\n\nSua candidatura ${candidatura.protocolo} foi ${approved ? 'aprovada' : 'recusada'}.\n\nMotivo informado pela equipe: ${justificativa}\n\nEquipe Super TEAM`
        );
        if (approved) {
            await conexao.execute(
                `UPDATE candidatura
                 SET status = 'APROVADA', motivo_decisao = ?, id_admin_revisor = ?, data_decisao = NOW()
                 WHERE id_candidatura = ?`,
                [justificativa, req.user.id_usuario, candidatura.id_candidatura]
            );
            await conexao.execute(
                "UPDATE usuario SET papel = 'MEMBRO', status_conta = 'ATIVO' WHERE id_usuario = ?",
                [idUsuario]
            );
        }
        await registrarAuditoria(conexao, req.user.id_usuario, `CANDIDATURA_${decisao}`, 'CANDIDATURA', idUsuario, {
            protocolo: candidatura.protocolo,
            justificativa: justificativa,
            usuarioExcluido: !approved,
            laudoEnfileiradoParaExclusao: chaveArmazenamento !== null
        });
        if (!approved) await conexao.execute('DELETE FROM usuario WHERE id_usuario = ?', [idUsuario]);
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }

    const documentDeletionPending = chaveArmazenamento
        ? !(await removerArquivoEnfileirado(chaveArmazenamento))
        : false;
    await processarFilaEmail();
    const [remainingEmails] = await pool.execute(
        "SELECT id_tarefa FROM fila_tarefa WHERE id_tarefa = ? AND tipo = 'ENVIAR_EMAIL' LIMIT 1",
        [emailQueueId]
    );
    res.json({ decision: decisao, documentDeletionPending, emailPending: remainingEmails.length > 0 });
});

api.get('/admin/applications/:userId/document', exigirPerfil('ADM'), async (req, res) => {
    const idUsuario = idPositivo(req.params.userId);
    const [rows] = await pool.execute(
        `SELECT c.protocolo, l.chave_armazenamento, l.tipo_mime
         FROM candidatura c JOIN laudo_comprobatorio l ON l.id_candidatura = c.id_candidatura
         WHERE c.id_usuario = ? ORDER BY c.id_candidatura DESC LIMIT 1`,
        [idUsuario]
    );
    const document = rows[0];
    if (!document) {
        res.status(404).json({ error: 'O laudo não está mais disponível.' });
        return;
    }
    const conteudoBinario = await abrirArquivo(document.chave_armazenamento);
    const extensao = document.tipo_mime === 'application/pdf' ? 'pdf' : document.tipo_mime === 'image/png' ? 'png' : 'jpg';
    res.setHeader('Content-Type', document.tipo_mime);
    res.setHeader('Content-Disposition', `inline; filename="laudo-${document.protocolo}.${extensao}"`);
    res.setHeader('Content-Length', conteudoBinario.length);
    res.send(conteudoBinario);
});

api.post('/admin/files/cleanup', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (_req, res) => {
    const resultado = await processarFilaExclusao();
    res.json(resultado);
});

api.patch('/admin/members/:userId/status', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idUsuario = idPositivo(req.params.userId);
    const statusMap = { ACTIVE: 'ATIVO', SUSPENDED: 'SUSPENSO', ENDED: 'BANIDO' };
    const situacao = statusMap[String(req.body?.status || '')];
    if (!situacao) {
        res.status(422).json({ error: 'Status de membro inválido.' });
        return;
    }
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [resultado] = await conexao.execute(
            `UPDATE usuario SET status_conta = ?
             WHERE id_usuario = ? AND papel = 'MEMBRO' AND status_conta IN ('ATIVO', 'SUSPENSO', 'BANIDO')`,
            [situacao, idUsuario]
        );
        if (resultado.affectedRows !== 1) throw erroHttp(404, 'Membro não encontrado.');
        await registrarAuditoria(conexao, req.user.id_usuario, `MEMBRO_${req.body.status}`, 'USUARIO', idUsuario);
        await conexao.commit();
        res.json({ status: req.body.status });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.put('/profile', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const nome = exigirTexto(req.body?.name, 2, 200, 'Nome');
    const { city, uf } = separarCidadeEstado(exigirTexto(req.body?.city, 2, 100, 'Cidade'));
    const biography = String(req.body?.biography || '').trim();
    if (biography.length > 2000) throw erroHttp(422, 'A biografia deve ter no máximo 2000 caracteres.');
    const visibilityMap = { PRIVATE: 'PRIVADO', MEMBERS: 'APENAS_MEMBROS', PUBLIC: 'PUBLICO' };
    const visibility = visibilityMap[String(req.body?.visibility || '')];
    if (!visibility) throw erroHttp(422, 'Opção de visibilidade inválida.');
    const interests = req.body?.interests;
    if (!Array.isArray(interests) || interests.length > 30 || interests.some((item) => typeof item !== 'string' || item.length > 80)) {
        throw erroHttp(422, 'A lista de interesses é inválida.');
    }

    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        await conexao.execute(
            'UPDATE usuario SET nome_social = ? WHERE id_usuario = ?',
            [nome, req.user.id_usuario]
        );
        await conexao.execute(
            `UPDATE perfil_membro
             SET cidade = ?, uf = ?, biografia = ?, visibilidade = ?, interesses = ?
             WHERE id_usuario = ?`,
            [city, uf, biography || null, visibility, JSON.stringify(interests), req.user.id_usuario]
        );
        await conexao.commit();
        res.json({ saved: true });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/profile/photo', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), profileUpload.single('profilePhoto'), async (req, res) => {
    if (!req.file) throw erroHttp(422, 'Selecione uma foto de perfil.');
    validarFotoPerfil(req.file.buffer, req.file.mimetype);
    const chaveArmazenamento = chaveArmazenamentoFotoPerfilPorMime(req.file.mimetype);
    await armazenarArquivo(chaveArmazenamento, req.file.buffer);
    const conexao = await pool.getConnection();
    let oldKey = null;
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            'SELECT foto_perfil_chave FROM perfil_membro WHERE id_usuario = ? FOR UPDATE',
            [req.user.id_usuario]
        );
        if (!rows[0]) throw erroHttp(404, 'Perfil não encontrado.');
        oldKey = rows[0].foto_perfil_chave;
        if (oldKey) await enfileirarExclusaoArquivo(conexao, oldKey);
        await conexao.execute(
            'UPDATE perfil_membro SET foto_perfil_chave = ? WHERE id_usuario = ?',
            [chaveArmazenamento, req.user.id_usuario]
        );
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        try {
            await excluirArquivo(chaveArmazenamento);
        } catch (cleanupError) {
            console.error('Falha ao remover uma foto de perfil não persistida:', cleanupError);
        }
        throw erro;
    } finally {
        conexao.release();
    }
    if (oldKey) await processarFilaExclusao();
    res.json({ photoUrl: `/api/members/${req.user.id_usuario}/photo` });
});

api.delete('/profile/photo', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const conexao = await pool.getConnection();
    let oldKey = null;
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            'SELECT foto_perfil_chave FROM perfil_membro WHERE id_usuario = ? FOR UPDATE',
            [req.user.id_usuario]
        );
        if (!rows[0]) throw erroHttp(404, 'Perfil não encontrado.');
        oldKey = rows[0].foto_perfil_chave;
        if (oldKey) await enfileirarExclusaoArquivo(conexao, oldKey);
        await conexao.execute(
            'UPDATE perfil_membro SET foto_perfil_chave = NULL WHERE id_usuario = ?',
            [req.user.id_usuario]
        );
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
    const documentDeletionPending = oldKey ? !(await removerArquivoEnfileirado(oldKey)) : false;
    res.json({ removed: true, documentDeletionPending });
});

api.get('/members/:userId/photo', exigirUsuario, async (req, res) => {
    const idUsuario = idPositivo(req.params.userId);
    const [rows] = await pool.execute(
        `SELECT u.status_conta, p.visibilidade, p.foto_perfil_chave
         FROM usuario u JOIN perfil_membro p ON p.id_usuario = u.id_usuario
         WHERE u.id_usuario = ? AND u.papel = 'MEMBRO' LIMIT 1`,
        [idUsuario]
    );
    const membro = rows[0];
    if (!membro || membro.status_conta !== 'ATIVO' || (Number(req.user.id_usuario) !== idUsuario && membro.visibilidade === 'PRIVADO')) {
        res.status(404).json({ error: 'Foto não encontrada.' });
        return;
    }
    if (!membro.foto_perfil_chave) {
        res.status(404).json({ error: 'Foto não encontrada.' });
        return;
    }
    const conteudoBinario = await abrirArquivo(membro.foto_perfil_chave);
    const extensao = membro.foto_perfil_chave.split('.').at(-1);
    const tipoMime = extensao === 'png' ? 'image/png' : extensao === 'webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', tipoMime);
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(conteudoBinario);
});

api.post('/articles', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const titulo = exigirTexto(req.body?.title, 5, 200, 'Título');
    const resumo = exigirTexto(req.body?.summary, 1, 500, 'Resumo');
    const categoria = exigirTexto(req.body?.categoryId, 1, 80, 'Categoria');
    const corpo = exigirTextoFormatado(req.body?.body, 20, 200000, 'Conteúdo');
    const urlImagemCapa = await urlImagemConteudoOpcional(req.body?.coverImageUrl);
    const idCategoria = await validarCategoriaArtigo(categoria);
    const slug = await gerarSlugUnicoArtigo(titulo);
    const [resultado] = await pool.execute(
        `INSERT INTO artigo_blog
            (id_autor_adm, id_categoria, titulo, slug, resumo, conteudo, midia_chave, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'RASCUNHO')`,
        [req.user.id_usuario, idCategoria, titulo, slug, resumo, corpo, urlImagemCapa]
    );
    await registrarAuditoria(pool, req.user.id_usuario, 'ARTIGO_DRAFT', 'ARTIGO', resultado.insertId);
    res.status(201).json({ id: resultado.insertId, slug, status: 'DRAFT' });
});

api.patch('/articles/:articleId', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idArtigo = idPositivo(req.params.articleId);
    const titulo = exigirTexto(req.body?.title, 5, 200, 'Título');
    const resumo = exigirTexto(req.body?.summary, 1, 500, 'Resumo');
    const categoria = exigirTexto(req.body?.categoryId, 1, 80, 'Categoria');
    const corpo = exigirTextoFormatado(req.body?.body, 20, 200000, 'Conteúdo');
    const urlImagemCapa = await urlImagemConteudoOpcional(req.body?.coverImageUrl);
    const idCategoria = await validarCategoriaArtigo(categoria);
    const slug = await gerarSlugUnicoArtigo(titulo, idArtigo);
    const [resultado] = await pool.execute(
        `UPDATE artigo_blog SET titulo = ?, slug = ?, id_categoria = ?, resumo = ?, conteudo = ?, midia_chave = ?
         WHERE id_artigo = ?`,
        [titulo, slug, idCategoria, resumo, corpo, urlImagemCapa, idArtigo]
    );
    if (resultado.affectedRows !== 1) throw erroHttp(404, 'Artigo não encontrado.');
    await registrarAuditoria(pool, req.user.id_usuario, 'ARTIGO_EDITADO', 'ARTIGO', idArtigo);
    res.json({ id: idArtigo, slug });
});

api.delete('/articles/:articleId', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idArtigo = idPositivo(req.params.articleId);
    const conexao = await pool.getConnection();
    const arquivosParaExcluir = new Set();
    try {
        await conexao.beginTransaction();
        const [artigos] = await conexao.execute(
            'SELECT id_artigo, midia_chave, conteudo FROM artigo_blog WHERE id_artigo = ? FOR UPDATE',
            [idArtigo]
        );
        const artigo = artigos[0];
        if (!artigo) throw erroHttp(404, 'Artigo não encontrado.');

        if (artigo.midia_chave) arquivosParaExcluir.add(artigo.midia_chave);
        for (const match of String(artigo.conteudo).matchAll(/\/api\/content-images\/(conteudo-[a-f0-9]{48}\.(?:jpg|png|webp))/g)) {
            arquivosParaExcluir.add(match[1]);
        }
        const [comentarios] = await conexao.execute(
            'SELECT conteudo FROM comentario_blog WHERE id_artigo = ?',
            [idArtigo]
        );
        for (const comentario of comentarios) {
            for (const match of String(comentario.conteudo).matchAll(/\/api\/content-images\/(conteudo-[a-f0-9]{48}\.(?:jpg|png|webp))/g)) {
                arquivosParaExcluir.add(match[1]);
            }
        }
        await conexao.execute(
            "DELETE FROM reacao WHERE tipo_alvo = 'COMENTARIO_BLOG' AND id_alvo IN (SELECT id_comentario FROM comentario_blog WHERE id_artigo = ?)",
            [idArtigo]
        );
        await conexao.execute("DELETE FROM reacao WHERE tipo_alvo = 'ARTIGO' AND id_alvo = ?", [idArtigo]);
        await conexao.execute('DELETE FROM artigo_blog WHERE id_artigo = ?', [idArtigo]);

        for (const chave of arquivosParaExcluir) {
            const [[referencias]] = await conexao.execute(
                `SELECT EXISTS(
                    SELECT 1 FROM artigo_blog WHERE midia_chave = ? OR LOCATE(?, conteudo) > 0
                    UNION ALL SELECT 1 FROM comentario_blog WHERE LOCATE(?, conteudo) > 0
                    UNION ALL SELECT 1 FROM discussao_forum WHERE LOCATE(?, conteudo) > 0
                    UNION ALL SELECT 1 FROM resposta_forum WHERE LOCATE(?, conteudo) > 0
                 ) AS emUso`,
                [chave, chave, chave, chave, chave]
            );
            if (!Number(referencias.emUso)) await enfileirarExclusaoArquivo(conexao, chave);
        }
        await registrarAuditoria(conexao, req.user.id_usuario, 'ARTIGO_EXCLUIDO', 'ARTIGO', idArtigo);
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }

    let documentDeletionPending = false;
    try {
        await processarFilaExclusao();
    } catch (erro) {
        documentDeletionPending = true;
        console.error('O artigo foi excluído, mas a fila de descarte de imagens não pôde ser processada agora:', erro);
    }
    if (!documentDeletionPending && arquivosParaExcluir.size) {
        const chaves = [...arquivosParaExcluir];
        const [pendentes] = await pool.execute(
            `SELECT id_tarefa FROM fila_tarefa
             WHERE tipo = 'EXCLUIR_ARQUIVO'
               AND JSON_UNQUOTE(JSON_EXTRACT(payload, '$.chave_armazenamento')) IN (${chaves.map(() => '?').join(', ')})`,
            chaves
        );
        documentDeletionPending = pendentes.length > 0;
    }
    res.json({ deleted: true, documentDeletionPending });
});

api.post('/articles/:articleId/status', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idArtigo = idPositivo(req.params.articleId);
    const statusMap = { DRAFT: 'RASCUNHO', PUBLISHED: 'PUBLICADO', ARCHIVED: 'ARQUIVADO' };
    const situacao = statusMap[String(req.body?.status || '')];
    if (!situacao) throw erroHttp(422, 'Status de artigo inválido.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [resultado] = await conexao.execute(
            `UPDATE artigo_blog
             SET status = ?, data_publicacao = CASE WHEN ? = 'PUBLICADO' THEN COALESCE(data_publicacao, NOW()) ELSE data_publicacao END
             WHERE id_artigo = ?`,
            [situacao, situacao, idArtigo]
        );
        if (resultado.affectedRows !== 1) throw erroHttp(404, 'Artigo não encontrado.');
        await registrarAuditoria(conexao, req.user.id_usuario, `ARTIGO_${req.body.status}`, 'ARTIGO', idArtigo);
        await conexao.commit();
        res.json({ status: req.body.status });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/articles/:articleId/comments', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    const idArtigo = idPositivo(req.params.articleId);
    const corpo = exigirTextoFormatado(req.body?.body, 1, 10000, 'Comentário');
    const parentId = req.body?.parentCommentId ? idPositivo(String(req.body.parentCommentId)) : null;
    const [artigos] = await pool.execute(
        "SELECT id_artigo FROM artigo_blog WHERE id_artigo = ? AND status = 'PUBLICADO' LIMIT 1",
        [idArtigo]
    );
    if (!artigos[0]) throw erroHttp(404, 'Artigo não encontrado.');
    if (parentId !== null) {
        const [parents] = await pool.execute(
            'SELECT id_comentario FROM comentario_blog WHERE id_comentario = ? AND id_artigo = ? AND oculto = 0',
            [parentId, idArtigo]
        );
        if (!parents[0]) throw erroHttp(422, 'O comentário respondido não pertence a este artigo.');
    }
    const [resultado] = await pool.execute(
        `INSERT INTO comentario_blog
            (id_artigo, id_usuario, id_comentario_pai, conteudo, is_resposta_oficial)
         VALUES (?, ?, ?, ?, ?)`,
        [idArtigo, req.user.id_usuario, parentId, corpo, req.user.papel === 'ADMIN' ? 1 : 0]
    );
    res.status(201).json({ id: resultado.insertId });
});

api.post('/articles/:articleId/comments/:commentId/reaction', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    const idArtigo = idPositivo(req.params.articleId);
    const idComentario = idPositivo(req.params.commentId);
    const [comentarios] = await pool.execute(
        `SELECT c.id_comentario
         FROM comentario_blog c
         JOIN artigo_blog a ON a.id_artigo = c.id_artigo
         WHERE c.id_comentario = ? AND c.id_artigo = ? AND c.oculto = 0 AND a.status = 'PUBLICADO'`,
        [idComentario, idArtigo]
    );
    if (!comentarios[0]) throw erroHttp(404, 'Comentário não encontrado.');
    const [existing] = await pool.execute(
        `SELECT id_usuario FROM reacao
         WHERE tipo_alvo = 'COMENTARIO_BLOG' AND id_alvo = ? AND id_usuario = ?`,
        [idComentario, req.user.id_usuario]
    );
    const active = !existing[0];
    if (active) {
        await pool.execute(
            `INSERT INTO reacao (tipo_alvo, id_alvo, id_usuario, tipo_reacao)
             VALUES ('COMENTARIO_BLOG', ?, ?, 'LIKE')`,
            [idComentario, req.user.id_usuario]
        );
    } else {
        await pool.execute(
            `DELETE FROM reacao
             WHERE tipo_alvo = 'COMENTARIO_BLOG' AND id_alvo = ? AND id_usuario = ?`,
            [idComentario, req.user.id_usuario]
        );
    }
    const [[count]] = await pool.execute(
        "SELECT COUNT(*) AS total FROM reacao WHERE tipo_alvo = 'COMENTARIO_BLOG' AND id_alvo = ?",
        [idComentario]
    );
    res.json({ active, count: Number(count.total) });
});

api.post('/articles/:articleId/reactions', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    const idArtigo = idPositivo(req.params.articleId);
    const tipo = String(req.body?.type || 'LIKE');
    if (!['LIKE', 'SUPPORT'].includes(tipo)) throw erroHttp(422, 'Tipo de reação inválido.');
    const [artigos] = await pool.execute(
        "SELECT id_artigo FROM artigo_blog WHERE id_artigo = ? AND status = 'PUBLICADO'",
        [idArtigo]
    );
    if (!artigos[0]) throw erroHttp(404, 'Artigo não encontrado.');
    const [existing] = await pool.execute(
        "SELECT tipo_reacao FROM reacao WHERE tipo_alvo = 'ARTIGO' AND id_alvo = ? AND id_usuario = ?",
        [idArtigo, req.user.id_usuario]
    );
    if (existing[0]?.tipo_reacao === tipo) {
        await pool.execute(
            "DELETE FROM reacao WHERE tipo_alvo = 'ARTIGO' AND id_alvo = ? AND id_usuario = ?",
            [idArtigo, req.user.id_usuario]
        );
        res.json({ active: false });
        return;
    }
    await pool.execute(
        `INSERT INTO reacao (tipo_alvo, id_alvo, id_usuario, tipo_reacao)
         VALUES ('ARTIGO', ?, ?, ?)
         ON DUPLICATE KEY UPDATE tipo_reacao = VALUES(tipo_reacao)`,
        [idArtigo, req.user.id_usuario, tipo]
    );
    res.json({ active: true });
});

api.post('/articles/:articleId/saved', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    const idArtigo = idPositivo(req.params.articleId);
    const [artigos] = await pool.execute(
        "SELECT id_artigo FROM artigo_blog WHERE id_artigo = ? AND status = 'PUBLICADO'",
        [idArtigo]
    );
    if (!artigos[0]) throw erroHttp(404, 'Artigo não encontrado.');
    const [existing] = await pool.execute(
        'SELECT id_artigo FROM artigo_salvo WHERE id_artigo = ? AND id_usuario = ?',
        [idArtigo, req.user.id_usuario]
    );
    if (existing[0]) {
        await pool.execute('DELETE FROM artigo_salvo WHERE id_artigo = ? AND id_usuario = ?', [idArtigo, req.user.id_usuario]);
        res.json({ saved: false });
        return;
    }
    await pool.execute(
        'INSERT INTO artigo_salvo (id_artigo, id_usuario) VALUES (?, ?)',
        [idArtigo, req.user.id_usuario]
    );
    res.json({ saved: true });
});

api.post('/discussions', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const titulo = exigirTexto(req.body?.title, 5, 200, 'Título');
    const categoria = exigirTexto(req.body?.categoryId, 2, 80, 'Categoria');
    const corpo = exigirTextoFormatado(req.body?.body, 12, 20000, 'Texto');
    const idCategoria = await validarCategoriaDiscussao(categoria);
    const [resultado] = await pool.execute(
        `INSERT INTO discussao_forum (id_usuario, id_categoria, titulo, conteudo)
         VALUES (?, ?, ?, ?)`,
        [req.user.id_usuario, idCategoria, titulo, corpo]
    );
    res.status(201).json({ id: resultado.insertId });
});

api.patch('/discussions/:discussionId', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const idDiscussao = idPositivo(req.params.discussionId);
    const titulo = exigirTexto(req.body?.title, 5, 200, 'Título');
    const corpo = exigirTextoFormatado(req.body?.body, 12, 20000, 'Texto');
    const [resultado] = await pool.execute(
        `UPDATE discussao_forum SET titulo = ?, conteudo = ?
         WHERE id_discussao = ? AND id_usuario = ? AND status = 'ATIVA'`,
        [titulo, corpo, idDiscussao, req.user.id_usuario]
    );
    if (!resultado.affectedRows) throw erroHttp(404, 'Discussão não encontrada ou não pertence à sua conta.');
    res.json({ updated: true });
});

api.delete('/discussions/:discussionId', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    const idDiscussao = idPositivo(req.params.discussionId);
    const ehAdministrador = req.user.papel === 'ADMIN';
    const [resultado] = await pool.execute(
        `UPDATE discussao_forum SET status = 'OCULTA'
         WHERE id_discussao = ? AND (? = 1 OR id_usuario = ?) AND status <> 'OCULTA'`,
        [idDiscussao, ehAdministrador ? 1 : 0, req.user.id_usuario]
    );
    if (!resultado.affectedRows) throw erroHttp(404, 'Discussão não encontrada ou não pertence à sua conta.');
    if (ehAdministrador) await registrarAuditoria(pool, req.user.id_usuario, 'DISCUSSAO_OCULTA', 'DISCUSSAO', idDiscussao);
    res.json({ removed: true });
});

api.post('/discussions/:discussionId/responses', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    const idDiscussao = idPositivo(req.params.discussionId);
    const corpo = exigirTextoFormatado(req.body?.body, 1, 10000, 'Resposta');
    const parentId = req.body?.parentResponseId ? idPositivo(String(req.body.parentResponseId)) : null;
    const [discussoes] = await pool.execute(
        "SELECT id_discussao FROM discussao_forum WHERE id_discussao = ? AND status = 'ATIVA'",
        [idDiscussao]
    );
    if (!discussoes[0]) throw erroHttp(404, 'Discussão não encontrada.');
    if (parentId !== null) {
        const [parents] = await pool.execute(
            'SELECT id_resposta FROM resposta_forum WHERE id_resposta = ? AND id_discussao = ? AND oculta = 0',
            [parentId, idDiscussao]
        );
        if (!parents[0]) throw erroHttp(422, 'A resposta pai não pertence a esta discussão.');
    }
    const [resultado] = await pool.execute(
        'INSERT INTO resposta_forum (id_discussao, id_usuario, id_resposta_pai, conteudo) VALUES (?, ?, ?, ?)',
        [idDiscussao, req.user.id_usuario, parentId, corpo]
    );
    res.status(201).json({ id: resultado.insertId });
});

api.post('/discussions/:discussionId/responses/:responseId/reaction', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    const idDiscussao = idPositivo(req.params.discussionId);
    const responseId = idPositivo(req.params.responseId);
    const [responses] = await pool.execute(
        `SELECT r.id_resposta
         FROM resposta_forum r
         JOIN discussao_forum d ON d.id_discussao = r.id_discussao
         WHERE r.id_resposta = ? AND r.id_discussao = ? AND r.oculta = 0 AND d.status = 'ATIVA'`,
        [responseId, idDiscussao]
    );
    if (!responses[0]) throw erroHttp(404, 'Resposta não encontrada.');
    const [existing] = await pool.execute(
        `SELECT id_usuario FROM reacao
         WHERE tipo_alvo = 'RESPOSTA_FORUM' AND id_alvo = ? AND id_usuario = ?`,
        [responseId, req.user.id_usuario]
    );
    const active = !existing[0];
    if (active) {
        await pool.execute(
            `INSERT INTO reacao (tipo_alvo, id_alvo, id_usuario, tipo_reacao)
             VALUES ('RESPOSTA_FORUM', ?, ?, 'LIKE')`,
            [responseId, req.user.id_usuario]
        );
    } else {
        await pool.execute(
            `DELETE FROM reacao
             WHERE tipo_alvo = 'RESPOSTA_FORUM' AND id_alvo = ? AND id_usuario = ?`,
            [responseId, req.user.id_usuario]
        );
    }
    const [[count]] = await pool.execute(
        "SELECT COUNT(*) AS total FROM reacao WHERE tipo_alvo = 'RESPOSTA_FORUM' AND id_alvo = ?",
        [responseId]
    );
    res.json({ active, count: Number(count.total) });
});

api.post('/discussions/:discussionId/vote', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const idDiscussao = idPositivo(req.params.discussionId);
    const tipoReacao = String(req.body?.type || '');
    if (!['LIKE', 'DISLIKE'].includes(tipoReacao)) throw erroHttp(422, 'Escolha curtir ou não curtir a publicação.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [discussoes] = await conexao.execute(
            "SELECT id_discussao FROM discussao_forum WHERE id_discussao = ? AND status = 'ATIVA' FOR UPDATE",
            [idDiscussao]
        );
        if (!discussoes[0]) throw erroHttp(404, 'Publicação não encontrada.');
        const [existentes] = await conexao.execute(
            'SELECT tipo_reacao FROM reacao_discussao WHERE id_discussao = ? AND id_usuario = ? FOR UPDATE',
            [idDiscussao, req.user.id_usuario]
        );
        if (existentes[0]?.tipo_reacao === tipoReacao) {
            await conexao.execute(
                'DELETE FROM reacao_discussao WHERE id_discussao = ? AND id_usuario = ?',
                [idDiscussao, req.user.id_usuario]
            );
        } else {
            await conexao.execute(
                `INSERT INTO reacao_discussao (id_discussao, id_usuario, tipo_reacao)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE tipo_reacao = VALUES(tipo_reacao)`,
                [idDiscussao, req.user.id_usuario, tipoReacao]
            );
        }
        const [[contagens]] = await conexao.execute(
            `SELECT
                COALESCE(SUM(tipo_reacao = 'LIKE'), 0) AS curtidas,
                COALESCE(SUM(tipo_reacao = 'DISLIKE'), 0) AS naoCurtidas
             FROM reacao_discussao WHERE id_discussao = ?`,
            [idDiscussao]
        );
        const [minhaReacao] = await conexao.execute(
            'SELECT tipo_reacao FROM reacao_discussao WHERE id_discussao = ? AND id_usuario = ?',
            [idDiscussao, req.user.id_usuario]
        );
        await conexao.commit();
        const reacaoAtiva = minhaReacao[0]?.tipo_reacao || null;
        res.json({
            active: reacaoAtiva === tipoReacao,
            myReaction: reacaoAtiva,
            likes: Number(contagens.curtidas),
            dislikes: Number(contagens.naoCurtidas)
        });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.get('/events/notifications/unread-count', exigirPerfil('MEMBRO'), async (req, res) => {
    const count = await contarNotificacoesNaoLidas(req.user.id_usuario);
    res.json({ count });
});

api.post('/events/notifications/read', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    await pool.execute(
        "UPDATE notificacao SET data_leitura = NOW() WHERE id_usuario = ? AND tipo = 'EVENTO' AND data_leitura IS NULL",
        [req.user.id_usuario]
    );
    res.json({ read: true });
});

api.get('/notifications', exigirUsuario, async (req, res) => {
    res.json(await carregarNotificacoes(req.user));
});

api.post('/notifications/read', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    await pool.execute(
        'UPDATE notificacao SET data_leitura = NOW() WHERE id_usuario = ? AND data_leitura IS NULL',
        [req.user.id_usuario]
    );
    await pool.execute(
        'UPDATE notificacao_conversa SET data_leitura = NOW() WHERE id_usuario = ? AND data_leitura IS NULL',
        [req.user.id_usuario]
    );
    await pool.execute(
        'UPDATE notificacao_denuncia SET data_leitura = NOW() WHERE id_usuario = ? AND data_leitura IS NULL',
        [req.user.id_usuario]
    );
    if (req.user.papel === 'ADMIN') {
        await pool.execute(
            `UPDATE inscricao_evento i
             JOIN palestra_evento e ON e.id_evento = i.id_evento
             SET i.data_leitura = NOW()
             WHERE i.status = 'PENDENTE' AND e.status = 'AGENDADO' AND i.data_leitura IS NULL`
        );
    } else {
        await pool.execute(
            `UPDATE conversa SET data_leitura = NOW()
             WHERE id_destinatario = ? AND status_solicitacao = 'PENDENTE' AND data_leitura IS NULL`,
            [req.user.id_usuario]
        );
    }
    res.json({ read: true });
});

api.post('/notifications/:notificationId/read', exigirCabecalhoMutacao, exigirUsuario, async (req, res) => {
    const identificador = String(req.params.notificationId || '');
    const match = /^(aviso|decisao-conversa|denuncia|conversa|inscricao)-([1-9]\d*)$/.exec(identificador);
    if (!match) throw erroHttp(422, 'Notificação inválida.');
    const id = idPositivo(match[2]);
    const tipo = match[1];
    let tabela;
    let colunaId;
    let condicoes;
    let parametros;
    if (tipo === 'aviso') {
        tabela = 'notificacao';
        colunaId = 'id_notificacao';
        condicoes = 'id_usuario = ?';
        parametros = [id, req.user.id_usuario];
    } else if (tipo === 'decisao-conversa') {
        tabela = 'notificacao_conversa';
        colunaId = 'id_notificacao_conversa';
        condicoes = 'id_usuario = ?';
        parametros = [id, req.user.id_usuario];
    } else if (tipo === 'denuncia') {
        tabela = 'notificacao_denuncia';
        colunaId = 'id_notificacao_denuncia';
        condicoes = 'id_usuario = ?';
        parametros = [id, req.user.id_usuario];
    } else if (tipo === 'conversa') {
        if (req.user.papel !== 'MEMBRO') throw erroHttp(404, 'Notificação não encontrada.');
        tabela = 'conversa';
        colunaId = 'id_conversa';
        condicoes = "id_destinatario = ? AND status_solicitacao = 'PENDENTE'";
        parametros = [id, req.user.id_usuario];
    } else {
        if (req.user.papel !== 'ADMIN') throw erroHttp(404, 'Notificação não encontrada.');
        tabela = 'inscricao_evento';
        colunaId = 'id_inscricao';
        condicoes = "status = 'PENDENTE' AND EXISTS (SELECT 1 FROM palestra_evento e WHERE e.id_evento = inscricao_evento.id_evento AND e.status = 'AGENDADO')";
        parametros = [id];
    }
    const [resultado] = await pool.execute(
        `UPDATE ${tabela} SET data_leitura = COALESCE(data_leitura, NOW()) WHERE ${colunaId} = ? AND ${condicoes}`,
        parametros
    );
    if (!resultado.affectedRows) {
        const [linhas] = await pool.execute(
            `SELECT ${colunaId} FROM ${tabela} WHERE ${colunaId} = ? AND ${condicoes} LIMIT 1`,
            parametros
        );
        if (!linhas[0]) throw erroHttp(404, 'Notificação não encontrada.');
    }
    res.json({ read: true });
});

api.post('/events', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const titulo = exigirTexto(req.body?.title, 1, 200, 'Título');
    const categoria = exigirTexto(req.body?.categoryId, 2, 80, 'Categoria do evento');
    const idCategoria = await validarCategoriaEvento(categoria);
    const description = exigirTexto(req.body?.description, 1, 10000, 'Descrição');
    const modalidade = modalidadeEventoDaRequisicao(req.body?.modality);
    const address = enderecoEventoDaRequisicao(req.body, modalidade);
    await validarEnderecoViaCep(address, modalidade);
    const startsAt = interpretarDataHora(req.body?.startsAt);
    const accessLink = urlHttpOpcional(req.body?.accessLink, 'Link do evento ou da gravação');
    if (modalidade !== 'PRESENCIAL' && !accessLink) throw erroHttp(422, 'Informe o link do evento online.');
    const requiresApproval = req.body?.requiresApproval;
    if (typeof requiresApproval !== 'boolean') throw erroHttp(422, 'Informe se a inscrição precisa de aprovação.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [resultado] = await conexao.execute(
            `INSERT INTO palestra_evento
                (titulo, id_categoria, descricao, modalidade, data_hora, capacidade_maxima, requer_aprovacao,
                 local_nome, cep, logradouro, numero, complemento, bairro, cidade, uf,
                 link_acesso_gravacao, status)
             VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'AGENDADO')`,
            [titulo, idCategoria, description, modalidade, startsAt, requiresApproval ? 1 : 0, address.location, address.postalCode,
                address.street, address.number, address.complement, address.neighborhood,
                address.city, address.uf, accessLink]
        );
        await conexao.execute(
            `INSERT INTO notificacao (id_usuario, tipo, id_evento, mensagem)
             SELECT id_usuario, 'EVENTO', ?, ?
             FROM usuario WHERE papel = 'MEMBRO' AND status_conta = 'ATIVO'`,
            [resultado.insertId, `Novo evento: ${titulo}`]
        );
        await registrarAuditoria(conexao, req.user.id_usuario, 'EVENTO_CRIADO', 'EVENTO', resultado.insertId);
        await conexao.commit();
        res.status(201).json({ id: resultado.insertId });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.patch('/events/:eventId', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idEvento = idPositivo(req.params.eventId);
    const titulo = exigirTexto(req.body?.title, 1, 200, 'Título');
    const categoria = exigirTexto(req.body?.categoryId, 2, 80, 'Categoria do evento');
    const idCategoria = await validarCategoriaEvento(categoria);
    const description = exigirTexto(req.body?.description, 1, 10000, 'Descrição');
    const modalidade = modalidadeEventoDaRequisicao(req.body?.modality);
    const address = enderecoEventoDaRequisicao(req.body, modalidade);
    await validarEnderecoViaCep(address, modalidade);
    const startsAt = interpretarDataHora(req.body?.startsAt);
    const accessLink = urlHttpOpcional(req.body?.accessLink, 'Link do evento ou da gravação');
    if (modalidade !== 'PRESENCIAL' && !accessLink) throw erroHttp(422, 'Informe o link do evento online.');
    const requiresApproval = req.body?.requiresApproval;
    if (typeof requiresApproval !== 'boolean') throw erroHttp(422, 'Informe se a inscrição precisa de aprovação.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [eventos] = await conexao.execute('SELECT id_evento FROM palestra_evento WHERE id_evento = ? FOR UPDATE', [idEvento]);
        if (!eventos[0]) throw erroHttp(404, 'Evento não encontrado.');
        await conexao.execute(
            `UPDATE palestra_evento
             SET titulo = ?, id_categoria = ?, descricao = ?, modalidade = ?, data_hora = ?, capacidade_maxima = NULL,
                 requer_aprovacao = ?, local_nome = ?, cep = ?, logradouro = ?, numero = ?,
                 complemento = ?, bairro = ?, cidade = ?, uf = ?, link_acesso_gravacao = ?
             WHERE id_evento = ?`,
            [titulo, idCategoria, description, modalidade, startsAt, requiresApproval ? 1 : 0, address.location, address.postalCode,
                address.street, address.number, address.complement, address.neighborhood,
                address.city, address.uf, accessLink, idEvento]
        );
        await conexao.execute(
            `UPDATE notificacao SET mensagem = ?, data_criacao = NOW(), data_leitura = NULL
             WHERE id_evento = ? AND tipo = 'EVENTO'`,
            [`Evento atualizado: ${titulo}`, idEvento]
        );
        await registrarAuditoria(conexao, req.user.id_usuario, 'EVENTO_EDITADO', 'EVENTO', idEvento);
        await conexao.commit();
        res.json({ updated: true });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.delete('/events/:eventId', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idEvento = idPositivo(req.params.eventId);
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [eventos] = await conexao.execute(
            'SELECT id_evento FROM palestra_evento WHERE id_evento = ? FOR UPDATE',
            [idEvento]
        );
        if (!eventos[0]) throw erroHttp(404, 'Evento não encontrado.');
        await conexao.execute('DELETE FROM palestra_evento WHERE id_evento = ?', [idEvento]);
        await registrarAuditoria(conexao, req.user.id_usuario, 'EVENTO_EXCLUIDO', 'EVENTO', idEvento);
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
    res.json({ deleted: true });
});

api.patch('/events/:eventId/status', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idEvento = idPositivo(req.params.eventId);
    const statusMap = { SCHEDULED: 'AGENDADO', COMPLETED: 'REALIZADO', CANCELLED: 'CANCELADO' };
    const situacao = statusMap[String(req.body?.status || '')];
    if (!situacao) throw erroHttp(422, 'Status do evento inválido.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [eventos] = await conexao.execute('SELECT id_evento FROM palestra_evento WHERE id_evento = ? FOR UPDATE', [idEvento]);
        if (!eventos[0]) throw erroHttp(404, 'Evento não encontrado.');
        await conexao.execute('UPDATE palestra_evento SET status = ? WHERE id_evento = ?', [situacao, idEvento]);
        if (situacao === 'CANCELADO') {
            await conexao.execute(
                "UPDATE inscricao_evento SET status = 'CANCELADA' WHERE id_evento = ? AND status = 'PENDENTE'",
                [idEvento]
            );
        }
        await conexao.execute(
            `UPDATE notificacao SET mensagem = ?, data_criacao = NOW(), data_leitura = NULL
             WHERE id_evento = ? AND tipo = 'EVENTO'`,
            [`Status do evento atualizado: ${req.body.status}`, idEvento]
        );
        await registrarAuditoria(conexao, req.user.id_usuario, `EVENTO_${req.body.status}`, 'EVENTO', idEvento);
        await conexao.commit();
        res.json({ status: req.body.status });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/events/:eventId/registrations', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const idEvento = idPositivo(req.params.eventId);
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [eventos] = await conexao.execute(
            "SELECT requer_aprovacao FROM palestra_evento WHERE id_evento = ? AND status = 'AGENDADO' FOR UPDATE",
            [idEvento]
        );
        const evento = eventos[0];
        if (!evento) throw erroHttp(404, 'Evento não está disponível.');
        const [existingRows] = await conexao.execute(
            'SELECT id_inscricao, status FROM inscricao_evento WHERE id_evento = ? AND id_usuario = ? FOR UPDATE',
            [idEvento, req.user.id_usuario]
        );
        const existing = existingRows[0];
        if (existing && !['CANCELADA', 'RECUSADA'].includes(existing.status)) {
            throw erroHttp(409, 'Você já possui inscrição para este evento.');
        }
        const situacao = evento.requer_aprovacao ? 'PENDENTE' : 'CONFIRMADA';
        if (existing) {
            await conexao.execute(
                'UPDATE inscricao_evento SET status = ?, data_inscricao = NOW(), data_leitura = NULL WHERE id_inscricao = ?',
                [situacao, existing.id_inscricao]
            );
        } else {
            await conexao.execute(
                'INSERT INTO inscricao_evento (id_evento, id_usuario, status) VALUES (?, ?, ?)',
                [idEvento, req.user.id_usuario, situacao]
            );
        }
        await conexao.commit();
        res.status(201).json({ status: situacao === 'PENDENTE' ? 'PENDING' : 'CONFIRMED' });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.delete('/events/:eventId/registrations', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const idEvento = idPositivo(req.params.eventId);
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        await conexao.execute('SELECT id_evento FROM palestra_evento WHERE id_evento = ? FOR UPDATE', [idEvento]);
        const [rows] = await conexao.execute(
            `SELECT id_inscricao, status
             FROM inscricao_evento WHERE id_evento = ? AND id_usuario = ? FOR UPDATE`,
            [idEvento, req.user.id_usuario]
        );
        const registration = rows[0];
        if (!registration || !['PENDENTE', 'CONFIRMADA'].includes(registration.status)) {
            throw erroHttp(404, 'Inscrição ativa não encontrada.');
        }
        await conexao.execute(
            "UPDATE inscricao_evento SET status = 'CANCELADA' WHERE id_inscricao = ?",
            [registration.id_inscricao]
        );
        await conexao.commit();
        res.json({ cancelled: true });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/admin/events/:eventId/registrations/:registrationId/decision', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idEvento = idPositivo(req.params.eventId);
    const idInscricao = idPositivo(req.params.registrationId);
    const decisao = String(req.body?.decision || '');
    if (!['APPROVED', 'REJECTED'].includes(decisao)) throw erroHttp(422, 'Decisão de inscrição inválida.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            `SELECT i.id_usuario, i.status, e.titulo, e.status AS status_evento
             FROM inscricao_evento i
             JOIN palestra_evento e ON e.id_evento = i.id_evento
             WHERE i.id_inscricao = ? AND i.id_evento = ? FOR UPDATE`,
            [idInscricao, idEvento]
        );
        const inscricao = rows[0];
        if (!inscricao || inscricao.status !== 'PENDENTE' || inscricao.status_evento !== 'AGENDADO') {
            throw erroHttp(409, 'Esta solicitação já foi analisada ou o evento não está mais ativo.');
        }
        const status = decisao === 'APPROVED' ? 'CONFIRMADA' : 'RECUSADA';
        await conexao.execute('UPDATE inscricao_evento SET status = ? WHERE id_inscricao = ?', [status, idInscricao]);
        await conexao.execute(
            'INSERT INTO notificacao (id_usuario, tipo, id_evento, mensagem) VALUES (?, \'EVENTO\', ?, ?)',
            [inscricao.id_usuario, idEvento, decisao === 'APPROVED'
                ? `Sua participação em "${inscricao.titulo}" foi aprovada.`
                : `Sua solicitação para participar de "${inscricao.titulo}" foi recusada.`]
        );
        await registrarAuditoria(conexao, req.user.id_usuario, `INSCRICAO_EVENTO_${decisao}`, 'EVENTO', idEvento);
        await conexao.commit();
        res.json({ status: decisao === 'APPROVED' ? 'CONFIRMED' : 'REJECTED' });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/conversations', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const otherId = idPositivo(String(req.body?.memberId || ''));
    if (otherId === Number(req.user.id_usuario)) throw erroHttp(422, 'Não é possível abrir uma conversa consigo.');
    const [membros] = await pool.execute(
        "SELECT id_usuario FROM usuario WHERE id_usuario = ? AND papel = 'MEMBRO' AND status_conta = 'ATIVO'",
        [otherId]
    );
    if (!membros[0]) throw erroHttp(404, 'Membro não encontrado ou sem acesso ativo.');
    const firstId = Math.min(Number(req.user.id_usuario), otherId);
    const secondId = Math.max(Number(req.user.id_usuario), otherId);
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            `SELECT id_conversa, status_solicitacao, id_solicitante,
                    TIMESTAMPDIFF(SECOND, data_resposta, NOW()) AS segundos_desde_resposta
             FROM conversa WHERE id_usuario_1 = ? AND id_usuario_2 = ? FOR UPDATE`,
            [firstId, secondId]
        );
        let conversa = rows[0];
        if (conversa?.status_solicitacao === 'ACEITA') {
            await conexao.commit();
            res.json({ id: Number(conversa.id_conversa), status: 'ACCEPTED' });
            return;
        }
        if (conversa?.status_solicitacao === 'RECUSADA'
            && Number(conversa.id_solicitante) === Number(req.user.id_usuario)) {
            const segundosDesdeResposta = conversa.segundos_desde_resposta == null
                ? null
                : Number(conversa.segundos_desde_resposta);
            if (segundosDesdeResposta !== null && Number.isFinite(segundosDesdeResposta) && segundosDesdeResposta < 300) {
                const segundosRestantes = 300 - Math.max(0, segundosDesdeResposta);
                throw erroHttp(429, `Aguarde ${segundosRestantes} segundos após a recusa antes de pedir novamente.`);
            }
        }
        if (conversa?.status_solicitacao === 'PENDENTE') {
            const status = Number(conversa.id_solicitante) === Number(req.user.id_usuario) ? 'PENDING' : 'INCOMING';
            await conexao.commit();
            res.json({ id: Number(conversa.id_conversa), status });
            return;
        }
        if (conversa) {
            await conexao.execute(
                `UPDATE conversa SET status_solicitacao = 'PENDENTE', id_solicitante = ?,
                    id_destinatario = ?, data_solicitacao = NOW(), data_resposta = NULL, data_leitura = NULL
                 WHERE id_conversa = ?`,
                [req.user.id_usuario, otherId, conversa.id_conversa]
            );
        } else {
            const [resultado] = await conexao.execute(
                `INSERT INTO conversa
                    (id_usuario_1, id_usuario_2, status_solicitacao, id_solicitante, id_destinatario, data_solicitacao)
                 VALUES (?, ?, 'PENDENTE', ?, ?, NOW())`,
                [firstId, secondId, req.user.id_usuario, otherId]
            );
            conversa = { id_conversa: resultado.insertId };
        }
        await conexao.commit();
        res.status(201).json({ id: Number(conversa.id_conversa), status: 'PENDING' });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.get('/conversations', exigirPerfil('MEMBRO'), async (req, res) => {
    const conversations = await buscarConversas(Number(req.user.id_usuario));
    res.json({ conversations });
});

api.post('/conversations/:conversationId/request-decision', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const idConversa = idPositivo(req.params.conversationId);
    const decisao = String(req.body?.decision || '');
    if (!['ACCEPTED', 'REJECTED'].includes(decisao)) throw erroHttp(422, 'Resposta à solicitação inválida.');
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            `SELECT id_solicitante, id_destinatario, status_solicitacao
             FROM conversa WHERE id_conversa = ? FOR UPDATE`,
            [idConversa]
        );
        const solicitacao = rows[0];
        if (!solicitacao || Number(solicitacao.id_destinatario) !== Number(req.user.id_usuario)) {
            throw erroHttp(404, 'Solicitação de conversa não encontrada.');
        }
        if (solicitacao.status_solicitacao !== 'PENDENTE') throw erroHttp(409, 'Esta solicitação já foi respondida.');
        await conexao.execute(
            'UPDATE conversa SET status_solicitacao = ?, data_resposta = NOW() WHERE id_conversa = ?',
            [decisao === 'ACCEPTED' ? 'ACEITA' : 'RECUSADA', idConversa]
        );
        await conexao.execute(
            'INSERT INTO notificacao_conversa (id_usuario, id_conversa, id_respondente, decisao) VALUES (?, ?, ?, ?)',
            [solicitacao.id_solicitante, idConversa, req.user.id_usuario, decisao === 'ACCEPTED' ? 'ACEITA' : 'RECUSADA']
        );
        await conexao.commit();
        res.json({ id: idConversa, status: decisao, conversationId: decisao === 'ACCEPTED' ? idConversa : null });
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
});

api.post('/conversations/:conversationId/messages', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const idConversa = idPositivo(req.params.conversationId);
    const corpo = exigirTexto(req.body?.body, 1, 2000, 'Mensagem');
    const [rows] = await pool.execute(
        `SELECT id_conversa FROM conversa
         WHERE id_conversa = ? AND status_solicitacao = 'ACEITA'
           AND (id_usuario_1 = ? OR id_usuario_2 = ?)`,
        [idConversa, req.user.id_usuario, req.user.id_usuario]
    );
    if (!rows[0]) throw erroHttp(404, 'Conversa não encontrada.');
    const [resultado] = await pool.execute(
        'INSERT INTO mensagem_direta (id_conversa, id_remetente, conteudo) VALUES (?, ?, ?)',
        [idConversa, req.user.id_usuario, corpo]
    );
    res.status(201).json({ id: resultado.insertId });
});

api.patch('/conversations/:conversationId/messages/:messageId', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const conversationId = idPositivo(req.params.conversationId);
    const messageId = idPositivo(req.params.messageId);
    const corpo = exigirTexto(req.body?.body, 1, 2000, 'Mensagem');
    const [resultado] = await pool.execute(
        `UPDATE mensagem_direta m
         JOIN conversa c ON c.id_conversa = m.id_conversa
         SET m.conteudo = ?
         WHERE m.id_mensagem = ? AND m.id_conversa = ? AND m.id_remetente = ?
           AND c.status_solicitacao = 'ACEITA'
           AND (c.id_usuario_1 = ? OR c.id_usuario_2 = ?)`,
        [corpo, messageId, conversationId, req.user.id_usuario, req.user.id_usuario, req.user.id_usuario]
    );
    if (!resultado.affectedRows) {
        const [rows] = await pool.execute(
            `SELECT m.id_mensagem FROM mensagem_direta m
             JOIN conversa c ON c.id_conversa = m.id_conversa
             WHERE m.id_mensagem = ? AND m.id_conversa = ? AND m.id_remetente = ?
               AND c.status_solicitacao = 'ACEITA'
               AND (c.id_usuario_1 = ? OR c.id_usuario_2 = ?)`,
            [messageId, conversationId, req.user.id_usuario, req.user.id_usuario, req.user.id_usuario]
        );
        if (!rows[0]) throw erroHttp(404, 'Mensagem não encontrada ou sem permissão para editá-la.');
    }
    res.json({ id: messageId });
});

api.delete('/conversations/:conversationId/messages/:messageId', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), async (req, res) => {
    const conversationId = idPositivo(req.params.conversationId);
    const messageId = idPositivo(req.params.messageId);
    const [resultado] = await pool.execute(
        `DELETE m FROM mensagem_direta m
         JOIN conversa c ON c.id_conversa = m.id_conversa
         WHERE m.id_mensagem = ? AND m.id_conversa = ? AND m.id_remetente = ?
           AND c.status_solicitacao = 'ACEITA'
           AND (c.id_usuario_1 = ? OR c.id_usuario_2 = ?)`,
        [messageId, conversationId, req.user.id_usuario, req.user.id_usuario, req.user.id_usuario]
    );
    if (!resultado.affectedRows) throw erroHttp(404, 'Mensagem não encontrada ou sem permissão para apagá-la.');
    res.status(204).end();
});

api.post('/reports', exigirCabecalhoMutacao, exigirPerfil('MEMBRO'), upload.single('evidence'), async (req, res) => {
    const targetMap = {
        ARTICLE: ['ARTIGO', 'artigo_blog', 'id_artigo', 'id_autor_adm'],
        COMMENT: ['COMENTARIO_BLOG', 'comentario_blog', 'id_comentario', 'id_usuario'],
        DISCUSSION: ['DISCUSSAO', 'discussao_forum', 'id_discussao', 'id_usuario'],
        FORUM_REPLY: ['RESPOSTA_FORUM', 'resposta_forum', 'id_resposta', 'id_usuario'],
        MESSAGE: ['MENSAGEM', 'mensagem_direta', 'id_mensagem', 'id_remetente'],
        ACCOUNT: ['USUARIO', 'usuario', 'id_usuario', 'id_usuario']
    };
    const targetType = String(req.body?.targetType || '');
    const idAlvo = idPositivo(String(req.body?.targetId || ''));
    const targetSpec = targetMap[targetType];
    if (!targetSpec) throw erroHttp(422, 'Tipo de conteúdo inválido.');
    const motivo = exigirTexto(req.body?.reason, 1, 120, 'Motivo');
    const description = String(req.body?.details || '').trim();
    if (description.length > 5000) throw erroHttp(422, 'Os detalhes devem ter no máximo 5000 caracteres.');
    if (targetType === 'MESSAGE' && !req.file) throw erroHttp(422, 'Anexe uma foto para denunciar uma mensagem privada.');
    if (req.file) {
        if (targetType !== 'MESSAGE') throw erroHttp(422, 'A foto comprobatória é aceita somente para denúncias de mensagens privadas.');
        if (req.file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png'].includes(req.file.mimetype)) {
            throw erroHttp(422, 'A foto deve ser JPG ou PNG e ter até 5 MB.');
        }
        validarConteudoArquivo(req.file.buffer, req.file.mimetype);
    }
    const [targets] = await pool.execute(
        `SELECT ${targetSpec[2]} AS id FROM ${targetSpec[1]} WHERE ${targetSpec[2]} = ?`,
        [idAlvo]
    );
    if (!targets[0]) throw erroHttp(404, 'O conteúdo denunciado não existe.');
    const [responsaveis] = await pool.execute(
        `SELECT ${targetSpec[3]} AS id_usuario FROM ${targetSpec[1]} WHERE ${targetSpec[2]} = ? LIMIT 1`,
        [idAlvo]
    );
    const idResponsavel = Number(responsaveis[0]?.id_usuario);
    if (idResponsavel === Number(req.user.id_usuario)) {
        throw erroHttp(403, 'Você não pode denunciar um conteúdo criado por sua própria conta.');
    }
    if (idResponsavel && ['COMMENT', 'FORUM_REPLY'].includes(targetType)) {
        const [responsavel] = await pool.execute('SELECT papel FROM usuario WHERE id_usuario = ? LIMIT 1', [idResponsavel]);
        if (responsavel[0]?.papel === 'ADMIN') throw erroHttp(403, 'Respostas da equipe administrativa não podem ser denunciadas.');
    }
    if (targetType === 'ACCOUNT') {
        const [usuarios] = await pool.execute('SELECT papel FROM usuario WHERE id_usuario = ? LIMIT 1', [idResponsavel]);
        if (!usuarios[0]) throw erroHttp(404, 'A conta denunciada não existe.');
        if (usuarios[0].papel === 'ADMIN') throw erroHttp(403, 'Contas administrativas não podem ser denunciadas.');
    }
    const evidencia = req.file ? chaveArmazenamentoPorMime(req.file.mimetype) : null;
    if (evidencia) await armazenarArquivo(evidencia, req.file.buffer);
    let resultado;
    try {
        [resultado] = await pool.execute(
            'INSERT INTO denuncia (id_denunciante, tipo_alvo, id_alvo, motivo, descricao, evidencia_chave) VALUES (?, ?, ?, ?, ?, ?)',
            [req.user.id_usuario, targetSpec[0], idAlvo, motivo, description || null, evidencia]
        );
    } catch (erro) {
        if (evidencia) await excluirArquivo(evidencia);
        throw erro;
    }
    res.status(201).json({ id: resultado.insertId });
});

api.get('/admin/reports/:reportId/evidence', exigirPerfil('ADM'), async (req, res) => {
    const id = idPositivo(req.params.reportId);
    const [rows] = await pool.execute(
        'SELECT evidencia_chave FROM denuncia WHERE id_denuncia = ? LIMIT 1',
        [id]
    );
    const chave = rows[0]?.evidencia_chave;
    if (!chave) throw erroHttp(404, 'A foto desta denúncia não está disponível.');
    const buffer = await abrirArquivo(chave);
    res.setHeader('Content-Type', chave.endsWith('.png') ? 'image/png' : 'image/jpeg');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
});

api.post('/admin/reports/:reportId/decision', exigirCabecalhoMutacao, exigirPerfil('ADM'), async (req, res) => {
    const idDenuncia = idPositivo(req.params.reportId);
    const decisao = String(req.body?.decision || '');
    if (!['DISMISSED', 'HIDDEN', 'REMOVED'].includes(decisao)) throw erroHttp(422, 'Decisão de moderação inválida.');
    const conexao = await pool.getConnection();
    const idsEmailsEnfileirados = [];
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.execute(
            `SELECT id_denunciante, tipo_alvo, id_alvo, motivo, descricao, status, evidencia_chave
             FROM denuncia WHERE id_denuncia = ? FOR UPDATE`,
            [idDenuncia]
        );
        const denuncia = rows[0];
        if (!denuncia || denuncia.status !== 'ABERTA') throw erroHttp(409, 'Esta denúncia já foi analisada.');
        const alvo = await buscarAlvoDenuncia(conexao, denuncia.tipo_alvo, Number(denuncia.id_alvo));
        if (decisao !== 'DISMISSED') {
            await moderarAlvo(conexao, denuncia.tipo_alvo, Number(denuncia.id_alvo), decisao);
        }
        const resultadoModeracao = resultadoDenuncia(denuncia.tipo_alvo, decisao);
        if (denuncia.evidencia_chave) await enfileirarExclusaoArquivo(conexao, denuncia.evidencia_chave);
        await conexao.execute(
            'UPDATE denuncia SET status = ?, id_admin_moderador = ?, data_resolucao = NOW(), evidencia_chave = NULL WHERE id_denuncia = ?',
            [decisao === 'DISMISSED' ? 'DESCARTADA' : 'PROCEDENTE', req.user.id_usuario, idDenuncia]
        );
        const [usuarios] = await conexao.execute(
            `SELECT id_usuario, email, COALESCE(nome_social, nome) AS nome
             FROM usuario WHERE id_usuario = ?`,
            [denuncia.id_denunciante]
        );
        const denunciante = usuarios[0];
        const destinatarios = new Map();
        if (denunciante) destinatarios.set(Number(denunciante.id_usuario), { ...denunciante, tipo: 'DENUNCIANTE' });
        if (alvo?.responsavelId && !destinatarios.has(alvo.responsavelId)) {
            const [responsaveis] = await conexao.execute(
                `SELECT id_usuario, email, COALESCE(nome_social, nome) AS nome
                 FROM usuario WHERE id_usuario = ?`,
                [alvo.responsavelId]
            );
            if (responsaveis[0]) {
                destinatarios.set(Number(responsaveis[0].id_usuario), { ...responsaveis[0], tipo: 'RESPONSAVEL' });
            }
        }
        for (const destinatario of destinatarios.values()) {
            const mensagem = mensagemResultadoDenuncia({
                idDenuncia,
                destinatario: destinatario.tipo,
                alvo,
                tipoAlvo: denuncia.tipo_alvo,
                idAlvo: Number(denuncia.id_alvo),
                motivo: denuncia.motivo,
                detalhes: denuncia.descricao,
                resultado: resultadoModeracao
            });
            await conexao.execute(
                'INSERT INTO notificacao_denuncia (id_usuario, id_denuncia, mensagem) VALUES (?, ?, ?)',
                [destinatario.id_usuario, idDenuncia, mensagem]
            );
            if (destinatario.email) {
                idsEmailsEnfileirados.push(await enfileirarEmail(
                    conexao,
                    destinatario.email,
                    'Resultado da análise de denúncia — Super TEAM',
                    `Olá, ${destinatario.nome}.\n\n${mensagem}\n\nEquipe Super TEAM`
                ));
            }
        }
        await registrarAuditoria(conexao, req.user.id_usuario, `DENUNCIA_${decisao}`, denuncia.tipo_alvo, Number(denuncia.id_alvo), { id_denuncia: idDenuncia });
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
    if (idsEmailsEnfileirados.length) await processarFilaEmail();
    let emailPending = false;
    if (idsEmailsEnfileirados.length) {
        const placeholders = idsEmailsEnfileirados.map(() => '?').join(', ');
        const [pendentes] = await pool.execute(
            `SELECT id_tarefa FROM fila_tarefa WHERE id_tarefa IN (${placeholders})`,
            idsEmailsEnfileirados
        );
        emailPending = pendentes.length > 0;
    }
    res.json({ status: decisao, emailPending });
});

api.get('/admin/audit', exigirPerfil('ADM'), async (_req, res) => {
    const [rows] = await pool.query(
        `SELECT a.id_auditoria, a.acao, a.entidade_afetada, a.id_entidade_afetada,
                a.detalhes, a.data_hora, u.nome, u.nome_social
         FROM registro_auditoria a
         LEFT JOIN usuario u ON u.id_usuario = a.id_admin
         ORDER BY a.data_hora DESC LIMIT 200`
    );
    res.json(rows.map((row) => ({
        id: row.id_auditoria,
        action: row.acao,
        entity: row.entidade_afetada,
        entityId: row.id_entidade_afetada,
        details: row.detalhes,
        actor: row.nome_social || row.nome || null,
        occurredAt: converterParaDataIso(row.data_hora)
    })));
});

app.use('/api', api);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Rota da API não encontrada.' }));

app.use(tratamentoErrosApi);

function dadosConta(usuario) {
    return {
        id: Number(usuario.id_usuario),
        email: usuario.email,
        role: usuario.papel === 'ADMIN' || usuario.perfil === 'ADM' ? 'ADMIN' : 'MEMBER',
        status: 'ACTIVE',
        name: usuario.nome_social || usuario.nome
    };
}

async function lerDadosIniciais(usuario) {
    const empty = {
        articles: [], discussions: [], events: [], members: [], conversations: [], notifications: [],
        articleCategories: [], discussionCategories: [], eventCategories: [],
        unreadEventCount: 0, unreadNotificationCount: 0,
        applications: [], reports: [], auditEvents: [], articleSaves: []
    };
    if (!usuario) {
        const [discussionCategories, eventCategories] = await Promise.all([
            buscarCategoriasDiscussao(),
            buscarCategoriasEvento()
        ]);
        return {
            account: null,
            profile: null,
            repository: {
                ...empty,
                discussionCategories,
                eventCategories
            }
        };
    }

    const idUsuario = Number(usuario.id_usuario);
    const ehAdministrador = usuario.papel === 'ADMIN' || usuario.perfil === 'ADM';
    const [
        perfil,
        artigos,
        discussoes,
        eventos,
        membros,
        conversations,
        articleCategories,
        discussionCategories,
        eventCategories,
        notificationData,
        candidaturas,
        denuncias,
        saved
    ] = await Promise.all([
        buscarPerfil(idUsuario),
        buscarArtigos(idUsuario, ehAdministrador),
        buscarDiscussoes(idUsuario, ehAdministrador),
        buscarEventos(ehAdministrador, idUsuario),
        buscarMembros(ehAdministrador, idUsuario),
        buscarConversas(idUsuario),
        buscarCategoriasArtigo(),
        buscarCategoriasDiscussao(),
        buscarCategoriasEvento(),
        carregarNotificacoes({ ...usuario, id_usuario: idUsuario, papel: ehAdministrador ? 'ADMIN' : 'MEMBRO' }),
        ehAdministrador ? buscarCandidaturas() : [],
        ehAdministrador ? buscarDenuncias() : [],
        buscarArtigosSalvos(idUsuario)
    ]);

    return {
        account: dadosConta(usuario),
        profile: perfil,
        repository: {
            articles: artigos,
            discussions: discussoes,
            events: eventos,
            members: membros,
            conversations,
            articleCategories,
            discussionCategories,
            eventCategories,
            notifications: notificationData.notifications,
            unreadNotificationCount: notificationData.unreadCount,
            unreadEventCount: notificationData.unreadEventCount,
            applications: candidaturas,
            reports: denuncias,
            auditEvents: [],
            articleSaves: saved
        }
    };
}

async function buscarPerfil(idUsuario) {
    const [rows] = await pool.execute(
        `SELECT u.id_usuario, u.nome, u.nome_social, p.biografia, p.cidade, p.uf, p.telefone,
                p.estado_relacionamento, p.nivel_suporte, p.interesses, p.visibilidade,
                p.foto_perfil_chave, u.data_criacao
         FROM usuario u JOIN perfil_membro p ON p.id_usuario = u.id_usuario
         WHERE u.id_usuario = ? LIMIT 1`,
        [idUsuario]
    );
    const row = rows[0];
    if (!row) return null;
    let interests = [];
    try {
        const decoded = typeof row.interesses === 'string' ? JSON.parse(row.interesses || '[]') : row.interesses;
        interests = Array.isArray(decoded) ? decoded : [];
    } catch (erro) {
        console.error('Interesses do perfil não estão em um JSON válido:', erro);
        interests = [];
    }
    return {
        name: row.nome_social || row.nome,
        city: `${row.cidade}${row.uf ? ` - ${row.uf}` : ''}`,
        phone: row.telefone || '',
        biography: row.biografia || '',
        relationshipStatus: row.estado_relacionamento || '',
        supportLevel: nivelSuporteParaInterface(row.nivel_suporte),
        visibility: visibilidadeParaInterface(row.visibilidade),
        interests,
        profilePhoto: row.foto_perfil_chave ? `/api/members/${idUsuario}/photo` : '',
        joined: new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(`${row.data_criacao.replace(' ', 'T')}-03:00`))
    };
}

async function buscarArtigos(idUsuario, ehAdministrador) {
    const [rows] = await pool.query(
        `SELECT a.*, u.nome AS autor_nome, c.nome AS categoria_nome
         FROM artigo_blog a JOIN usuario u ON u.id_usuario = a.id_autor_adm
         JOIN categoria c ON c.id_categoria = a.id_categoria AND c.escopo = 'ARTIGO'
         ${ehAdministrador ? '' : "WHERE a.status = 'PUBLICADO'"}
         ORDER BY COALESCE(a.data_publicacao, a.data_criacao) DESC, a.id_artigo DESC`
    );
    const artigos = [];
    for (const row of rows) {
        const [comentarios] = await pool.execute(
            `SELECT c.id_comentario, c.id_comentario_pai, c.conteudo, c.is_resposta_oficial,
                    c.data_criacao, c.id_usuario, u.nome AS autor_nome,
                    (SELECT COUNT(*) FROM reacao r WHERE r.tipo_alvo = 'COMENTARIO_BLOG' AND r.id_alvo = c.id_comentario) AS reacoes,
                    EXISTS(SELECT 1 FROM reacao r WHERE r.tipo_alvo = 'COMENTARIO_BLOG' AND r.id_alvo = c.id_comentario AND r.id_usuario = ?) AS minha_reacao
             FROM comentario_blog c JOIN usuario u ON u.id_usuario = c.id_usuario
             WHERE c.id_artigo = ? AND c.oculto = 0 ORDER BY c.data_criacao`,
            [idUsuario, row.id_artigo]
        );
        const [reactions] = await pool.execute(
            `SELECT tipo_reacao, COUNT(*) AS total,
                    MAX(CASE WHEN id_usuario = ? THEN 1 ELSE 0 END) AS is_mine
             FROM reacao WHERE tipo_alvo = 'ARTIGO' AND id_alvo = ? GROUP BY tipo_reacao`,
            [idUsuario, row.id_artigo]
        );
        artigos.push({
            id: Number(row.id_artigo),
            authorId: Number(row.id_autor_adm),
            authorName: row.autor_nome,
            categoryId: row.categoria_nome,
            title: row.titulo,
            slug: row.slug,
            summary: row.resumo,
            body: sanitizarTextoFormatado(row.conteudo),
            coverImageUrl: row.midia_chave ? `/api/content-images/${row.midia_chave}` : '',
            status: statusArtigoParaInterface(row.status),
            publishedAt: row.data_publicacao ? converterParaDataIso(row.data_publicacao) : null,
            createdAt: converterParaDataIso(row.data_criacao),
            comments: comentarios.map((comentario) => ({
                id: Number(comentario.id_comentario),
                articleId: Number(row.id_artigo),
                authorId: comentario.autor_nome,
                authorAccountId: Number(comentario.id_usuario),
                parentCommentId: comentario.id_comentario_pai === null ? null : Number(comentario.id_comentario_pai),
                body: sanitizarTextoFormatado(comentario.conteudo),
                official: Boolean(comentario.is_resposta_oficial),
                likes: Number(comentario.reacoes),
                likedByMe: Boolean(Number(comentario.minha_reacao)),
                createdAt: converterParaDataIso(comentario.data_criacao)
            })),
            reactions: Object.fromEntries(reactions.map((reaction) => [reaction.tipo_reacao, {
                count: Number(reaction.total),
                active: Boolean(reaction.is_mine)
            }]))
        });
    }
    return artigos;
}

async function buscarDiscussoes(idUsuario, ehAdministrador) {
    const [rows] = await pool.execute(
        `SELECT d.*, u.nome AS autor_nome, c.nome AS categoria_nome,
                (SELECT COUNT(*) FROM reacao_discussao r
                 WHERE r.id_discussao = d.id_discussao AND r.tipo_reacao = 'LIKE') AS curtidas,
                (SELECT COUNT(*) FROM reacao_discussao r
                 WHERE r.id_discussao = d.id_discussao AND r.tipo_reacao = 'DISLIKE') AS naoCurtidas,
                (SELECT r.tipo_reacao FROM reacao_discussao r
                 WHERE r.id_discussao = d.id_discussao AND r.id_usuario = ?) AS minha_reacao
         FROM discussao_forum d JOIN usuario u ON u.id_usuario = d.id_usuario
         JOIN categoria c ON c.id_categoria = d.id_categoria AND c.escopo = 'DISCUSSAO'
         ${ehAdministrador ? '' : "WHERE d.status = 'ATIVA'"}
         ORDER BY d.data_criacao DESC`,
        [idUsuario]
    );
    const discussoes = [];
    for (const row of rows) {
        const [comentarios] = await pool.execute(
            `SELECT r.id_resposta, r.id_resposta_pai, r.id_usuario, r.conteudo, r.data_criacao,
                    u.nome AS autor_nome,
                    (SELECT COUNT(*) FROM reacao f WHERE f.tipo_alvo = 'RESPOSTA_FORUM' AND f.id_alvo = r.id_resposta) AS reacoes,
                    EXISTS(SELECT 1 FROM reacao f WHERE f.tipo_alvo = 'RESPOSTA_FORUM' AND f.id_alvo = r.id_resposta AND f.id_usuario = ?) AS minha_reacao
             FROM resposta_forum r JOIN usuario u ON u.id_usuario = r.id_usuario
             WHERE r.id_discussao = ? AND r.oculta = 0 ORDER BY r.data_criacao`,
            [idUsuario, row.id_discussao]
        );
        discussoes.push({
            id: Number(row.id_discussao),
            authorId: Number(row.id_usuario),
            authorName: row.autor_nome,
            categoryId: row.categoria_nome,
            title: row.titulo,
            body: sanitizarTextoFormatado(row.conteudo),
            status: row.status === 'ATIVA' ? 'PUBLISHED' : row.status === 'FECHADA' ? 'CLOSED' : 'REMOVED',
            createdAt: converterParaDataIso(row.data_criacao),
            reactions: {
                LIKE: { count: Number(row.curtidas), active: row.minha_reacao === 'LIKE' },
                DISLIKE: { count: Number(row.naoCurtidas), active: row.minha_reacao === 'DISLIKE' }
            },
            comments: comentarios.map((comentario) => ({
                id: Number(comentario.id_resposta),
                discussionId: Number(row.id_discussao),
                authorId: comentario.autor_nome,
                authorAccountId: Number(comentario.id_usuario),
                parentCommentId: comentario.id_resposta_pai === null ? null : Number(comentario.id_resposta_pai),
                body: sanitizarTextoFormatado(comentario.conteudo),
                likes: Number(comentario.reacoes),
                likedByMe: Boolean(Number(comentario.minha_reacao)),
                createdAt: converterParaDataIso(comentario.data_criacao)
            }))
        });
    }
    return discussoes;
}

async function buscarEventos(ehAdministrador, idUsuario) {
    const [rows] = await pool.query(
        `SELECT e.*, c.nome AS categoria_nome
         FROM palestra_evento e LEFT JOIN categoria c ON c.id_categoria = e.id_categoria AND c.escopo = 'EVENTO'
         ${ehAdministrador ? '' : "WHERE e.status <> 'CANCELADO'"} ORDER BY e.data_hora`
    );
    const resultado = [];
    for (const row of rows) {
        const [registrations] = await pool.execute(
            `SELECT i.id_inscricao, i.id_usuario, i.status,
                    COALESCE(u.nome_social, u.nome) AS nome, u.email
             FROM inscricao_evento i JOIN usuario u ON u.id_usuario = i.id_usuario
             WHERE i.id_evento = ? ${ehAdministrador ? '' : 'AND i.id_usuario = ?'}
             ORDER BY i.data_inscricao`,
            ehAdministrador ? [row.id_evento] : [row.id_evento, idUsuario]
        );
        const modalidade = row.modalidade || 'PRESENCIAL';
        resultado.push({
            id: Number(row.id_evento),
            title: row.titulo,
            categoryId: row.categoria_nome || '',
            description: row.descricao,
            startsAt: converterParaDataIso(row.data_hora),
            location: row.local_nome || (modalidade === 'ONLINE' ? 'Online' : ''),
            modality: modalidade,
            address: {
                postalCode: row.cep || '',
                street: row.logradouro || '',
                number: row.numero || '',
                complement: row.complemento || '',
                neighborhood: row.bairro || '',
                city: row.cidade || '',
                state: row.uf || ''
            },
            accessLink: linkAcessoEventoVisivel({
                status: row.status,
                modalidade,
                linkAcesso: row.link_acesso_gravacao,
                ehAdministrador,
                requerAprovacao: Boolean(row.requer_aprovacao),
                statusInscricao: registrations.find(
                    (registration) => Number(registration.id_usuario) === Number(idUsuario)
                )?.status
            }),
            recordingUrl: row.status === 'REALIZADO' ? row.link_acesso_gravacao || '' : '',
            capacity: row.capacidade_maxima === null ? null : Number(row.capacidade_maxima),
            requiresApproval: Boolean(row.requer_aprovacao),
            status: row.status === 'AGENDADO' ? 'PUBLISHED' : row.status === 'REALIZADO' ? 'COMPLETED' : 'CANCELLED',
            registrations: registrations.map((registration) => ({
                id: Number(registration.id_inscricao),
                eventId: Number(row.id_evento),
                accountId: Number(registration.id_usuario),
                ...(ehAdministrador ? { name: registration.nome, email: registration.email } : {}),
                status: registration.status === 'CONFIRMADA' ? 'CONFIRMED'
                    : registration.status === 'PENDENTE' ? 'PENDING'
                        : registration.status === 'RECUSADA' ? 'REJECTED'
                            : registration.status === 'LISTA_ESPERA' ? 'WAITLISTED' : 'CANCELLED'
            }))
        });
    }
    return resultado;
}

async function buscarMembros(ehAdministrador, idUsuarioAtual) {
    const [rows] = await pool.execute(
        `SELECT u.id_usuario, u.nome, u.nome_social, u.email, u.status_conta, u.data_criacao,
                p.cidade, p.uf, p.genero, p.biografia, p.interesses, p.visibilidade, p.foto_perfil_chave
         FROM usuario u JOIN perfil_membro p ON p.id_usuario = u.id_usuario
         WHERE u.papel = 'MEMBRO'
           AND ${ehAdministrador ? "u.status_conta IN ('ATIVO', 'SUSPENSO', 'BANIDO')" : "u.status_conta = 'ATIVO'"}
           ${ehAdministrador ? '' : 'AND u.id_usuario <> ?'}
         ORDER BY u.nome`,
        ehAdministrador ? [] : [idUsuarioAtual]
    );
    return rows.map((row) => {
        let interests = [];
        try {
            const decoded = typeof row.interesses === 'string' ? JSON.parse(row.interesses || '[]') : row.interesses;
            interests = Array.isArray(decoded) ? decoded : [];
        } catch (erro) {
            console.error(`Interesses do perfil ${row.id_usuario} não estão em um JSON válido:`, erro);
            interests = [];
        }
        const isPrivateForViewer = row.visibilidade === 'PRIVADO' && Number(row.id_usuario) !== idUsuarioAtual;
        return {
            id: Number(row.id_usuario),
            name: row.nome_social || row.nome,
            ...(ehAdministrador || Number(row.id_usuario) === idUsuarioAtual ? { email: row.email } : {}),
            city: isPrivateForViewer ? '' : `${row.cidade}${row.uf ? ` - ${row.uf}` : ''}`,
            gender: row.genero || 'NAO_INFORMADO',
            joined: new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(`${row.data_criacao.replace(' ', 'T')}-03:00`)),
            interests: isPrivateForViewer ? [] : interests,
            biography: isPrivateForViewer ? '' : row.biografia || '',
            visibility: visibilidadeParaInterface(row.visibilidade),
            profilePhoto: row.foto_perfil_chave ? `/api/members/${row.id_usuario}/photo` : '',
            status: row.status_conta === 'ATIVO' ? 'ACTIVE' : row.status_conta === 'SUSPENSO' ? 'SUSPENDED' : 'ENDED'
        };
    });
}

async function buscarConversas(idUsuario) {
    const [rows] = await pool.execute(
        `SELECT c.id_conversa,
                CASE WHEN c.id_usuario_1 = ? THEN c.id_usuario_2 ELSE c.id_usuario_1 END AS outro_usuario,
                COALESCE(u.nome_social, u.nome) AS outro_nome,
                m.id_mensagem, m.id_remetente, m.conteudo, m.data_envio
         FROM conversa c
         JOIN usuario u ON u.id_usuario = CASE WHEN c.id_usuario_1 = ? THEN c.id_usuario_2 ELSE c.id_usuario_1 END
         LEFT JOIN mensagem_direta m ON m.id_conversa = c.id_conversa AND m.oculta = 0
         WHERE (c.id_usuario_1 = ? OR c.id_usuario_2 = ?) AND c.status_solicitacao = 'ACEITA'
         ORDER BY c.data_criacao DESC, m.data_envio`,
        [idUsuario, idUsuario, idUsuario, idUsuario]
    );
    const conversas = new Map();
    for (const row of rows) {
        const idConversa = Number(row.id_conversa);
        if (!conversas.has(idConversa)) {
            const nome = row.outro_nome.trim();
            conversas.set(idConversa, {
                id: idConversa,
                participantId: Number(row.outro_usuario),
                participants: [idUsuario, Number(row.outro_usuario)],
                name: nome,
                initials: nome.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
                preview: 'Inicie uma conversa',
                messages: []
            });
        }
        if (row.id_mensagem !== null) {
            const conversa = conversas.get(idConversa);
            conversa.messages.push({
                id: Number(row.id_mensagem),
                from: Number(row.id_remetente) === idUsuario ? 'me' : 'them',
                body: row.conteudo,
                time: new Date(`${row.data_envio.replace(' ', 'T')}-03:00`).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                sentAt: converterParaDataIso(row.data_envio)
            });
            conversa.preview = row.conteudo;
        }
    }
    return [...conversas.values()];
}

async function buscarCategoriasArtigo() {
    const [rows] = await pool.query("SELECT nome FROM categoria WHERE escopo = 'ARTIGO' ORDER BY nome");
    return rows.map((row) => row.nome);
}

async function buscarCategoriasDiscussao() {
    const [rows] = await pool.query("SELECT nome FROM categoria WHERE escopo = 'DISCUSSAO' ORDER BY nome");
    return rows.map((row) => row.nome);
}

async function buscarCategoriasEvento() {
    const [rows] = await pool.query("SELECT nome FROM categoria WHERE escopo = 'EVENTO' ORDER BY nome");
    return rows.map((row) => row.nome);
}

async function contarNotificacoesNaoLidas(idUsuario) {
    await pool.execute(
        `INSERT INTO notificacao (id_usuario, tipo, id_evento, mensagem)
         SELECT ?, 'EVENTO', e.id_evento, CONCAT('Novo evento: ', e.titulo)
         FROM palestra_evento e
         WHERE e.status = 'AGENDADO' AND e.data_hora > NOW()
           AND NOT EXISTS (
               SELECT 1 FROM notificacao n
               WHERE n.id_usuario = ? AND n.id_evento = e.id_evento AND n.tipo = 'EVENTO'
           )`,
        [idUsuario, idUsuario]
    );
    const [[row]] = await pool.execute(
        `SELECT COUNT(*) AS total
         FROM notificacao n
         JOIN palestra_evento e ON e.id_evento = n.id_evento
         WHERE n.id_usuario = ? AND n.tipo = 'EVENTO' AND n.data_leitura IS NULL
           AND e.status = 'AGENDADO' AND e.data_hora > NOW()`,
        [idUsuario]
    );
    return Number(row.total);
}

async function carregarNotificacoes(usuario) {
    const idUsuario = Number(usuario.id_usuario);
    const ehAdministrador = usuario.papel === 'ADMIN' || usuario.perfil === 'ADM';
    const unreadEventCount = ehAdministrador ? 0 : await contarNotificacoesNaoLidas(idUsuario);
    const [notificacoesSalvas] = await pool.execute(
        `SELECT id_notificacao, tipo, id_evento, mensagem, data_criacao, data_leitura
         FROM notificacao WHERE id_usuario = ?
         ORDER BY data_criacao DESC, id_notificacao DESC LIMIT 30`,
        [idUsuario]
    );
    const notificacoes = notificacoesSalvas.map((row) => ({
        id: `aviso-${Number(row.id_notificacao)}`,
        type: row.tipo === 'EVENTO' ? 'EVENT' : 'GENERAL',
        message: row.mensagem,
        href: row.tipo === 'EVENTO' ? '/eventos' : '/mensagens',
        createdAt: converterParaDataIso(row.data_criacao),
        read: Boolean(row.data_leitura)
    }));

    if (ehAdministrador) {
        const [inscricoesPendentes] = await pool.execute(
            `SELECT i.id_inscricao, i.id_evento, i.data_leitura, u.nome_social, u.nome, e.titulo, i.data_inscricao
             FROM inscricao_evento i
             JOIN palestra_evento e ON e.id_evento = i.id_evento
             JOIN usuario u ON u.id_usuario = i.id_usuario
             WHERE i.status = 'PENDENTE' AND e.status = 'AGENDADO'
             ORDER BY i.data_inscricao DESC LIMIT 30`
        );
        notificacoes.push(...inscricoesPendentes.map((row) => ({
            id: `inscricao-${Number(row.id_inscricao)}`,
            type: 'EVENT_REGISTRATION',
            message: `${row.nome_social || row.nome} solicitou participação em "${row.titulo}".`,
            eventId: Number(row.id_evento),
            registrationId: Number(row.id_inscricao),
            createdAt: converterParaDataIso(row.data_inscricao),
            read: Boolean(row.data_leitura)
        })));
    } else {
        const [solicitacoes] = await pool.execute(
            `SELECT c.id_conversa, c.id_solicitante, c.data_solicitacao, c.data_leitura,
                    COALESCE(u.nome_social, u.nome) AS nome
             FROM conversa c JOIN usuario u ON u.id_usuario = c.id_solicitante
             WHERE c.id_destinatario = ? AND c.status_solicitacao = 'PENDENTE'
             ORDER BY c.data_solicitacao DESC LIMIT 30`,
            [idUsuario]
        );
        notificacoes.push(...solicitacoes.map((row) => ({
            id: `conversa-${Number(row.id_conversa)}`,
            type: 'CONVERSATION_REQUEST',
            message: `${row.nome} pediu permissão para iniciar uma conversa.`,
            conversationId: Number(row.id_conversa),
            requesterId: Number(row.id_solicitante),
            href: `/membros/${Number(row.id_solicitante)}`,
            createdAt: converterParaDataIso(row.data_solicitacao),
            read: Boolean(row.data_leitura)
        })));
        const [decisoes] = await pool.execute(
            `SELECT n.id_notificacao_conversa, n.id_conversa, n.decisao, n.data_criacao, n.data_leitura,
                    COALESCE(u.nome_social, u.nome) AS nome
             FROM notificacao_conversa n
             JOIN usuario u ON u.id_usuario = n.id_respondente
             WHERE n.id_usuario = ?
             ORDER BY n.data_criacao DESC, n.id_notificacao_conversa DESC LIMIT 30`,
            [idUsuario]
        );
        notificacoes.push(...decisoes.map((row) => ({
            id: `decisao-conversa-${Number(row.id_notificacao_conversa)}`,
            type: 'CONVERSATION_DECISION',
            message: row.decisao === 'ACEITA'
                ? `${row.nome} aceitou seu pedido de conversa.`
                : `${row.nome} recusou seu pedido de conversa.`,
            conversationId: Number(row.id_conversa),
            conversationAccepted: row.decisao === 'ACEITA',
            href: '/mensagens',
            createdAt: converterParaDataIso(row.data_criacao),
            read: Boolean(row.data_leitura)
        })));
    }

    const [avisosDenuncias] = await pool.execute(
        `SELECT id_notificacao_denuncia, mensagem, data_criacao, data_leitura
         FROM notificacao_denuncia WHERE id_usuario = ?
         ORDER BY data_criacao DESC, id_notificacao_denuncia DESC LIMIT 30`,
        [idUsuario]
    );
    notificacoes.push(...avisosDenuncias.map((row) => ({
        id: `denuncia-${Number(row.id_notificacao_denuncia)}`,
        type: 'REPORT_DECISION',
        message: row.mensagem,
        createdAt: converterParaDataIso(row.data_criacao),
        read: Boolean(row.data_leitura)
    })));

    const [[naoLidas]] = await pool.execute(
        'SELECT COUNT(*) AS total FROM notificacao WHERE id_usuario = ? AND data_leitura IS NULL',
        [idUsuario]
    );
    const [[denunciasNaoLidas]] = await pool.execute(
        'SELECT COUNT(*) AS total FROM notificacao_denuncia WHERE id_usuario = ? AND data_leitura IS NULL',
        [idUsuario]
    );
    let quantidadeDecisoesNaoLidas = 0;
    if (!ehAdministrador) {
        const [[decisoesNaoLidas]] = await pool.execute(
            'SELECT COUNT(*) AS total FROM notificacao_conversa WHERE id_usuario = ? AND data_leitura IS NULL',
            [idUsuario]
        );
        quantidadeDecisoesNaoLidas = Number(decisoesNaoLidas.total);
    }
    const querySolicitacoesNaoLidas = ehAdministrador
        ? `SELECT COUNT(*) AS total FROM inscricao_evento i
           JOIN palestra_evento e ON e.id_evento = i.id_evento
           WHERE i.status = 'PENDENTE' AND e.status = 'AGENDADO' AND i.data_leitura IS NULL`
        : `SELECT COUNT(*) AS total FROM conversa
           WHERE id_destinatario = ? AND status_solicitacao = 'PENDENTE' AND data_leitura IS NULL`;
    const [solicitacoesNaoLidas] = await pool.execute(querySolicitacoesNaoLidas, ehAdministrador ? [] : [idUsuario]);
    notificacoes.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return {
        notifications: notificacoes.slice(0, 40),
        unreadCount: Number(naoLidas.total) + Number(denunciasNaoLidas.total)
            + quantidadeDecisoesNaoLidas + Number(solicitacoesNaoLidas[0].total),
        unreadEventCount
    };
}

async function buscarCandidaturas() {
    const [rows] = await pool.query(
        `SELECT c.id_candidatura, c.id_usuario, c.protocolo, c.status, c.data_envio,
                u.nome, u.email, p.nivel_suporte, l.tipo_mime
         FROM candidatura c
         JOIN usuario u ON u.id_usuario = c.id_usuario
         LEFT JOIN perfil_membro p ON p.id_usuario = c.id_usuario
         LEFT JOIN laudo_comprobatorio l ON l.id_candidatura = c.id_candidatura
         WHERE c.status IN ('SUBMETIDA', 'EM_ANALISE', 'ENCAMINHADA')
           AND u.email_verificado = 1
         ORDER BY c.data_envio`
    );
    return rows.map((row) => ({
        id: Number(row.id_usuario),
        applicationId: Number(row.id_candidatura),
        protocol: row.protocolo,
        name: row.nome,
        email: row.email,
        submittedAt: converterParaDataIso(row.data_envio),
        supportLevel: nivelSuporteParaInterface(row.nivel_suporte),
        status: statusCandidaturaParaInterface(row.status),
        documentStatus: row.tipo_mime ? 'UPLOADED' : 'DELETED',
        mediaType: row.tipo_mime
    }));
}

async function buscarAlvoDenuncia(conexao, tipo, idAlvo) {
    const consultas = {
        ARTIGO: `SELECT a.titulo, a.resumo, a.conteudo, a.id_autor_adm AS responsavel_id,
                        COALESCE(u.nome_social, u.nome) AS responsavel_nome
                 FROM artigo_blog a JOIN usuario u ON u.id_usuario = a.id_autor_adm
                 WHERE a.id_artigo = ?`,
        COMENTARIO_BLOG: `SELECT a.titulo AS titulo_pai, a.slug AS slug_pai, c.conteudo, c.id_usuario AS responsavel_id,
                                 COALESCE(u.nome_social, u.nome) AS responsavel_nome
                          FROM comentario_blog c
                          JOIN artigo_blog a ON a.id_artigo = c.id_artigo
                          JOIN usuario u ON u.id_usuario = c.id_usuario
                          WHERE c.id_comentario = ?`,
        DISCUSSAO: `SELECT d.titulo, d.conteudo, d.id_usuario AS responsavel_id,
                           COALESCE(u.nome_social, u.nome) AS responsavel_nome
                    FROM discussao_forum d JOIN usuario u ON u.id_usuario = d.id_usuario
                    WHERE d.id_discussao = ?`,
        RESPOSTA_FORUM: `SELECT d.titulo AS titulo_pai, r.conteudo, r.id_usuario AS responsavel_id,
                                COALESCE(u.nome_social, u.nome) AS responsavel_nome
                         FROM resposta_forum r
                         JOIN discussao_forum d ON d.id_discussao = r.id_discussao
                         JOIN usuario u ON u.id_usuario = r.id_usuario
                         WHERE r.id_resposta = ?`,
        MENSAGEM: `SELECT m.conteudo, m.id_remetente AS responsavel_id,
                          COALESCE(u.nome_social, u.nome) AS responsavel_nome
                   FROM mensagem_direta m JOIN usuario u ON u.id_usuario = m.id_remetente
                   WHERE m.id_mensagem = ?`,
        USUARIO: `SELECT u.id_usuario AS responsavel_id,
                         COALESCE(u.nome_social, u.nome) AS responsavel_nome,
                         p.biografia AS conteudo
                  FROM usuario u LEFT JOIN perfil_membro p ON p.id_usuario = u.id_usuario
                  WHERE u.id_usuario = ? AND u.papel = 'MEMBRO'`
    };
    const consulta = consultas[tipo];
    if (!consulta) throw erroHttp(422, 'Tipo de alvo não reconhecido.');
    const [rows] = await conexao.execute(consulta, [idAlvo]);
    const row = rows[0];
    if (!row) return null;

    const rotuloTipo = rotuloTipoDenuncia(tipo);
    const titulo = tipo === 'USUARIO' ? row.responsavel_nome
        : tipo === 'COMENTARIO_BLOG' || tipo === 'RESPOSTA_FORUM' ? row.titulo_pai
            : row.titulo;
    const identificacao = tipo === 'USUARIO'
        ? `Conta de ${row.responsavel_nome}`
        : `${rotuloTipo}${titulo ? ` em "${titulo}"` : ''}`;
    const resumoTexto = textoPlanoDenuncia(tipo === 'ARTIGO' ? row.resumo || row.conteudo : row.conteudo);
    return {
        identificacao,
        titulo: titulo || '',
        slug: row.slug_pai || '',
        conteudo: sanitizarTextoFormatado(row.conteudo || ''),
        resumoTexto,
        responsavelId: row.responsavel_id === null || row.responsavel_id === undefined
            ? null : Number(row.responsavel_id),
        responsavelNome: row.responsavel_nome || ''
    };
}

function rotuloTipoDenuncia(tipo) {
    return ({
        ARTIGO: 'Artigo',
        COMENTARIO_BLOG: 'Comentário',
        DISCUSSAO: 'Discussão',
        RESPOSTA_FORUM: 'Resposta no fórum',
        MENSAGEM: 'Mensagem privada',
        USUARIO: 'Conta'
    })[tipo] || 'Conteúdo';
}

function textoPlanoDenuncia(valor) {
    return String(valor || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;|&#160;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 360);
}

function resultadoDenuncia(tipo, decisao) {
    if (decisao === 'DISMISSED') return 'A denúncia foi encerrada sem ação; o conteúdo ou a conta permanece disponível.';
    if (tipo === 'USUARIO') {
        return decisao === 'HIDDEN' ? 'A conta foi suspensa.' : 'A conta foi encerrada.';
    }
    return decisao === 'HIDDEN'
        ? 'O conteúdo foi ocultado da visualização da comunidade.'
        : 'O conteúdo foi retirado da visualização da comunidade; o registro foi preservado para auditoria.';
}

function mensagemResultadoDenuncia({ idDenuncia, destinatario, alvo, tipoAlvo, idAlvo, motivo, detalhes, resultado }) {
    const item = alvo?.identificacao || `${rotuloTipoDenuncia(tipoAlvo)} #${idAlvo}`;
    const trecho = alvo?.resumoTexto ? `\nTrecho relacionado: ${alvo.resumoTexto}` : '';
    const complemento = destinatario === 'DENUNCIANTE' && detalhes
        ? `\nDetalhes que você enviou: ${detalhes}`
        : '';
    if (destinatario === 'DENUNCIANTE') {
        return `Sua denúncia #${idDenuncia} sobre ${item} foi analisada.\nResultado: ${resultado}\nMotivo informado: ${motivo}${complemento}${trecho}`;
    }
    return `Uma denúncia sobre ${item} foi analisada.\nResultado: ${resultado}\nMotivo informado: ${motivo}${trecho}\nA identidade de quem denunciou é mantida em sigilo.`;
}

async function buscarDenuncias() {
    const [rows] = await pool.query(
        `SELECT id_denuncia, tipo_alvo, id_alvo, motivo, descricao, status, data_denuncia, evidencia_chave
         FROM denuncia WHERE status = 'ABERTA' ORDER BY data_denuncia DESC`
    );
    const denuncias = [];
    for (const row of rows) {
        const alvo = await buscarAlvoDenuncia(pool, row.tipo_alvo, Number(row.id_alvo));
        denuncias.push({
            id: Number(row.id_denuncia),
            targetType: tipoDenunciaParaInterface(row.tipo_alvo),
            targetId: Number(row.id_alvo),
            target: alvo?.identificacao || `${rotuloTipoDenuncia(row.tipo_alvo)} #${row.id_alvo}`,
            targetAuthor: alvo?.responsavelNome || '',
            reportedContent: alvo?.conteudo || '',
            targetHref: row.tipo_alvo === 'COMENTARIO_BLOG' && alvo?.slug
                ? `/artigo/${encodeURIComponent(alvo.slug)}#comentario-${Number(row.id_alvo)}`
                : '',
            evidenceUrl: row.evidencia_chave ? `/api/admin/reports/${Number(row.id_denuncia)}/evidence` : '',
            context: row.descricao || '',
            reason: row.motivo,
            status: row.status === 'ABERTA' ? 'OPEN' : row.status === 'PROCEDENTE' ? 'RESOLVED' : 'DISMISSED',
            received: converterParaDataIso(row.data_denuncia)
        });
    }
    return denuncias;
}

async function buscarArtigosSalvos(idUsuario) {
    const [rows] = await pool.execute('SELECT id_artigo FROM artigo_salvo WHERE id_usuario = ?', [idUsuario]);
    return rows.map((row) => `${idUsuario}:${row.id_artigo}`);
}

async function processarFilaExclusao() {
    const [rows] = await pool.query(
        `SELECT id_tarefa, payload
         FROM fila_tarefa
         WHERE tipo = 'EXCLUIR_ARQUIVO' AND tentativas < 10 AND proxima_tentativa <= NOW()
         ORDER BY id_tarefa LIMIT 50`
    );
    let deleted = 0;
    let pendentes = 0;
    for (const row of rows) {
        try {
            const payload = typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload;
            await excluirArquivo(payload.chave_armazenamento);
            await pool.execute('DELETE FROM fila_tarefa WHERE id_tarefa = ?', [row.id_tarefa]);
            deleted++;
        } catch (erro) {
            pendentes++;
            console.error(`Não foi possível apagar o arquivo da tarefa ${row.id_tarefa}; ficará na fila para nova tentativa:`, erro);
            await pool.execute(
                `UPDATE fila_tarefa
                 SET tentativas = tentativas + 1,
                     proxima_tentativa = DATE_ADD(NOW(), INTERVAL 15 MINUTE),
                     ultimo_erro = ?
                 WHERE id_tarefa = ?`,
                [String(erro.message).slice(0, 500), row.id_tarefa]
            );
        }
    }
    return { deleted, pending: pendentes };
}

async function removerArquivoEnfileirado(chaveArmazenamento) {
    await processarFilaExclusao();
    const [rows] = await pool.execute(
        `SELECT id_tarefa FROM fila_tarefa
         WHERE tipo = 'EXCLUIR_ARQUIVO' AND JSON_UNQUOTE(JSON_EXTRACT(payload, '$.chave_armazenamento')) = ?
         LIMIT 1`,
        [chaveArmazenamento]
    );
    return rows.length === 0;
}

async function enfileirarExclusaoArquivo(conexao, chaveArmazenamento) {
    await conexao.execute(
        "INSERT INTO fila_tarefa (tipo, payload) VALUES ('EXCLUIR_ARQUIVO', ?)",
        [JSON.stringify({ chave_armazenamento: chaveArmazenamento })]
    );
}

async function enfileirarEmail(conexao, destinatario, assunto, corpo) {
    const [resultado] = await conexao.execute(
        "INSERT INTO fila_tarefa (tipo, payload) VALUES ('ENVIAR_EMAIL', ?)",
        [JSON.stringify({ destinatario, assunto, corpo })]
    );
    return resultado.insertId;
}

async function processarFilaEmail() {
    if (!emailConfigurado()) {
        const [[count]] = await pool.query("SELECT COUNT(*) AS pending FROM fila_tarefa WHERE tipo = 'ENVIAR_EMAIL'");
        return { sent: 0, pending: Number(count.pending) };
    }

    const [rows] = await pool.query(
        `SELECT id_tarefa, payload, tentativas
         FROM fila_tarefa
         WHERE tipo = 'ENVIAR_EMAIL'
           AND tentativas < 5 AND proxima_tentativa <= NOW()
         ORDER BY id_tarefa LIMIT 20`
    );
    let sent = 0;
    for (const row of rows) {
        try {
            const payload = typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload;
            await enviarEmail({ to: payload.destinatario, subject: payload.assunto, text: payload.corpo });
            await pool.execute('DELETE FROM fila_tarefa WHERE id_tarefa = ?', [row.id_tarefa]);
            sent++;
        } catch (erro) {
            await pool.execute(
                `UPDATE fila_tarefa
                 SET tentativas = tentativas + 1,
                     proxima_tentativa = DATE_ADD(NOW(), INTERVAL 15 MINUTE),
                     ultimo_erro = ?
                 WHERE id_tarefa = ?`,
                [String(erro.message).slice(0, 500), row.id_tarefa]
            );
            console.error(`Falha ao enviar e-mail da fila ${row.id_tarefa}:`, erro.message);
        }
    }
    const [[count]] = await pool.query("SELECT COUNT(*) AS pending FROM fila_tarefa WHERE tipo = 'ENVIAR_EMAIL'");
    return { sent, pending: Number(count.pending) };
}

async function limparVerificacoesEmailExpiradas() {
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();
        const [rows] = await conexao.query(
            `SELECT id_usuario
             FROM usuario
             WHERE papel = 'CANDIDATO' AND email_verificado = 0
               AND token_verificacao IS NOT NULL AND token_expira_em <= NOW()
             ORDER BY token_expira_em LIMIT 50 FOR UPDATE`
        );
        for (const row of rows) {
            const [laudos] = await conexao.execute(
                'SELECT chave_armazenamento FROM laudo_comprobatorio WHERE id_usuario = ?',
                [row.id_usuario]
            );
            for (const laudo of laudos) await enfileirarExclusaoArquivo(conexao, laudo.chave_armazenamento);
            await conexao.execute(
                'DELETE FROM usuario WHERE id_usuario = ?',
                [row.id_usuario]
            );
        }
        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

async function moderarAlvo(conexao, tipo, idAlvo, decisao) {
    const targetActions = {
        ARTIGO: async () => conexao.execute("UPDATE artigo_blog SET status = 'ARQUIVADO' WHERE id_artigo = ?", [idAlvo]),
        COMENTARIO_BLOG: async () => conexao.execute('UPDATE comentario_blog SET oculto = 1 WHERE id_comentario = ?', [idAlvo]),
        DISCUSSAO: async () => conexao.execute("UPDATE discussao_forum SET status = 'OCULTA' WHERE id_discussao = ?", [idAlvo]),
        RESPOSTA_FORUM: async () => conexao.execute('UPDATE resposta_forum SET oculta = 1 WHERE id_resposta = ?', [idAlvo]),
        MENSAGEM: async () => conexao.execute('UPDATE mensagem_direta SET oculta = 1 WHERE id_mensagem = ?', [idAlvo]),
        USUARIO: async () => conexao.execute(
            `UPDATE usuario SET status_conta = ?
             WHERE id_usuario = ? AND papel = 'MEMBRO'`,
            [decisao === 'HIDDEN' ? 'SUSPENSO' : 'BANIDO', idAlvo]
        )
    };
    const acao = targetActions[tipo];
    if (!acao) throw erroHttp(422, 'Tipo de alvo não reconhecido.');
    const [resultado] = await acao();
    if (!resultado.affectedRows) throw erroHttp(404, 'O conteúdo denunciado não existe mais.');
}

async function gerarSlugUnicoArtigo(titulo, idExcluido = null) {
    const base = titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 180) || 'artigo';
    let slug = base;
    while (true) {
        const [rows] = await pool.execute(
            `SELECT id_artigo FROM artigo_blog WHERE slug = ? ${idExcluido === null ? '' : 'AND id_artigo <> ?'} LIMIT 1`,
            idExcluido === null ? [slug] : [slug, idExcluido]
        );
        if (!rows[0]) return slug;
        slug = `${base}-${crypto.randomBytes(3).toString('hex')}`;
    }
}

function modalidadeEventoDaRequisicao(valor) {
    const modalidade = String(valor || '');
    if (!['ONLINE', 'PRESENCIAL', 'HIBRIDO'].includes(modalidade)) {
        throw erroHttp(422, 'Selecione se o evento será online, presencial ou híbrido.');
    }
    return modalidade;
}

function enderecoEventoDaRequisicao(corpo, modalidade) {
    if (modalidade === 'ONLINE') {
        return {
            postalCode: '',
            street: '',
            number: '',
            complement: '',
            neighborhood: '',
            city: '',
            uf: '',
            location: 'Online'
        };
    }
    const postalCode = String(corpo?.postalCode || '').replace(/\D/g, '');
    if (!/^\d{8}$/.test(postalCode)) throw erroHttp(422, 'Informe um CEP válido com 8 dígitos.');
    const street = exigirTexto(corpo?.street, 2, 150, 'Logradouro');
    const number = exigirTexto(corpo?.number, 1, 20, 'Número');
    const complement = String(corpo?.complement || '').trim();
    const neighborhood = String(corpo?.neighborhood || '').trim();
    const city = exigirTexto(corpo?.city, 2, 100, 'Cidade');
    const uf = exigirTexto(corpo?.state, 2, 2, 'Estado').toUpperCase();
    if (!/^[A-Z]{2}$/.test(uf)) throw erroHttp(422, 'Selecione um estado válido.');
    if (complement.length > 80 || neighborhood.length > 100) throw erroHttp(422, 'Confira o complemento e o bairro do endereço.');
    const location = [
        `${street}, ${number}`,
        complement,
        neighborhood,
        `${city} - ${uf}`,
        `CEP ${postalCode.slice(0, 5)}-${postalCode.slice(5)}`
    ].filter(Boolean).join(', ');
    if (location.length > 255) throw erroHttp(422, 'O endereço completo ultrapassa o limite permitido. Abrevie o complemento.');
    return { postalCode, street, number, complement: complement || null, neighborhood: neighborhood || null, city, uf, location };
}

async function validarEnderecoViaCep(endereco, modalidade) {
    if (modalidade === 'ONLINE') return;
    let resposta;
    let dados;
    try {
        resposta = await fetch(`https://viacep.com.br/ws/${endereco.postalCode}/json/`, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(8000)
        });
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        dados = await resposta.json();
    } catch {
        throw erroHttp(503, 'Não foi possível validar o endereço agora. Tente novamente em alguns instantes.');
    }
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw erroHttp(503, 'O serviço de CEP retornou uma resposta inválida. Tente novamente.');
    }
    if (dados.erro) throw erroHttp(422, 'O CEP informado não foi encontrado.');
    const normalizar = (texto) => String(texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLocaleLowerCase('pt-BR');
    if (normalizar(dados.localidade) !== normalizar(endereco.city)
        || String(dados.uf || '').toUpperCase() !== endereco.uf) {
        throw erroHttp(422, `O CEP informado não corresponde à cidade e UF selecionadas (${dados.localidade}/${dados.uf}).`);
    }
}

function exigirTextoFormatado(valor, minimo, maximo, rotulo) {
    if (typeof valor !== 'string') throw erroHttp(422, `${rotulo} é obrigatório.`);
    const conteudo = sanitizarTextoFormatado(valor);
    const texto = conteudo.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').trim();
    const textLength = [...texto].length;
    const hasImage = /<img\b/i.test(conteudo);
    if ((textLength < minimo && !hasImage) || textLength > maximo || conteudo.length > (maximo * 8) + 2000) {
        throw erroHttp(422, `${rotulo} deve ter entre ${minimo} e ${maximo} caracteres.`);
    }
    return conteudo;
}

async function validarCategoriaArtigo(nome) {
    const [rows] = await pool.execute(
        "SELECT id_categoria FROM categoria WHERE escopo = 'ARTIGO' AND nome = ? LIMIT 1",
        [nome]
    );
    if (!rows[0]) throw erroHttp(422, 'Selecione uma categoria editorial cadastrada.');
    return Number(rows[0].id_categoria);
}

async function validarCategoriaDiscussao(nome) {
    const [rows] = await pool.execute(
        "SELECT id_categoria FROM categoria WHERE escopo = 'DISCUSSAO' AND nome = ? LIMIT 1",
        [nome]
    );
    if (!rows[0]) throw erroHttp(422, 'Selecione uma categoria de discussão cadastrada.');
    return Number(rows[0].id_categoria);
}

async function validarCategoriaEvento(nome) {
    const [rows] = await pool.execute(
        "SELECT id_categoria FROM categoria WHERE escopo = 'EVENTO' AND nome = ? LIMIT 1",
        [nome]
    );
    if (!rows[0]) throw erroHttp(422, 'Selecione uma categoria de evento cadastrada.');
    return Number(rows[0].id_categoria);
}

async function urlImagemConteudoOpcional(valor) {
    if (valor === undefined || valor === null || valor === '') return null;
    const url = exigirTexto(valor, 1, 200, 'Imagem de capa');
    const match = /^\/api\/content-images\/(conteudo-[a-f0-9]{48}\.(?:jpg|png|webp))$/.exec(url);
    if (!match) throw erroHttp(422, 'A imagem de capa deve ser enviada pelo editor.');
    return match[1];
}

function exigirTexto(valor, minimo, maximo, rotulo) {
    if (typeof valor !== 'string') throw erroHttp(422, `${rotulo} é obrigatório.`);
    const texto = valor.trim();
    const length = [...texto].length;
    if (length < minimo || length > maximo) throw erroHttp(422, `${rotulo} deve ter entre ${minimo} e ${maximo} caracteres.`);
    return texto;
}

function exigirNomeCategoriaPermitido(escopo, nome) {
    const nomeReservado = escopo === 'DISCUSSAO' ? 'todos os tópicos' : 'todas';
    if (nome.trim().toLocaleLowerCase('pt-BR') === nomeReservado) {
        throw erroHttp(422, 'Este nome é reservado para o filtro geral de categorias.');
    }
}

async function exigirEspacoCategoria(escopo, nome) {
    const [existentes] = await pool.execute(
        'SELECT id_categoria FROM categoria WHERE escopo = ? AND nome = ? LIMIT 1',
        [escopo, nome]
    );
    if (existentes[0]) throw erroHttp(409, 'Já existe uma categoria com esse nome.');
    const [[{ total }]] = await pool.query(
        'SELECT COUNT(*) AS total FROM categoria WHERE escopo = ?',
        [escopo]
    );
    if (Number(total) >= LIMITE_CATEGORIAS_POR_ESCOPO) {
        const tipo = escopo === 'ARTIGO' ? 'editoriais' : escopo === 'EVENTO' ? 'de eventos' : 'de discussão';
        throw erroHttp(409, `O limite de ${LIMITE_CATEGORIAS_POR_ESCOPO} categorias ${tipo} foi atingido.`);
    }
}

function urlHttpOpcional(valor, rotulo) {
    if (valor === undefined || valor === null || valor === '') return null;
    const texto = exigirTexto(valor, 1, 500, rotulo);
    let url;
    try {
        url = new URL(texto);
    } catch {
        throw erroHttp(422, `${rotulo} deve ser um endereço HTTP ou HTTPS válido.`);
    }
    if (!['http:', 'https:'].includes(url.protocol)) {
        throw erroHttp(422, `${rotulo} deve usar HTTP ou HTTPS.`);
    }
    return url.toString();
}

function idPositivo(valor) {
    const identificador = Number(valor);
    if (!Number.isSafeInteger(identificador) || identificador < 1) throw erroHttp(404, 'Registro não encontrado.');
    return identificador;
}

function erroHttp(situacao, mensagem) {
    return Object.assign(new Error(mensagem), { status: situacao });
}

function urlAplicacao(caminho) {
    const origem = (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
    return new URL(caminho, `${origem}/`).toString();
}

function separarCidadeEstado(entrada) {
    const match = entrada.match(/^(.*?)\s*(?:-|,)\s*([A-Za-z]{2})$/);
    if (!match) return { city: entrada.trim(), uf: 'NI' };
    return { city: match[1].trim(), uf: match[2].toUpperCase() };
}

function nivelSuporteParaBanco(valor) {
    const map = {
        LEVEL_1: 'NIVEL_1',
        LEVEL_2: 'NIVEL_2',
        LEVEL_3: 'NIVEL_3',
        UNDER_INVESTIGATION: 'NAO_INFORMADO'
    };
    const resultado = map[String(valor || '')];
    if (!resultado) throw erroHttp(422, 'Nível de suporte inválido.');
    return resultado;
}

function nivelSuporteParaInterface(valor) {
    return valor === 'NIVEL_1' ? 'LEVEL_1'
        : valor === 'NIVEL_2' ? 'LEVEL_2'
            : valor === 'NIVEL_3' ? 'LEVEL_3' : 'UNDER_INVESTIGATION';
}

function visibilidadeParaInterface(valor) {
    return valor === 'PRIVADO' ? 'PRIVATE' : valor === 'PUBLICO' ? 'PUBLIC' : 'MEMBERS';
}

function statusArtigoParaInterface(valor) {
    return valor === 'RASCUNHO' ? 'DRAFT' : valor === 'PUBLICADO' ? 'PUBLISHED' : 'ARCHIVED';
}

function statusCandidaturaParaInterface(valor) {
    return valor === 'EM_ANALISE' ? 'UNDER_REVIEW'
        : valor === 'ENCAMINHADA' ? 'FORWARDED'
            : valor === 'APROVADA' ? 'APPROVED'
                : valor === 'REPROVADA' ? 'REJECTED' : 'SUBMITTED';
}

function faixaEtariaCandidatura(idade) {
    return idade < 18 ? '16-17' : idade < 25 ? '18-24' : idade < 35 ? '25-34' : idade < 45 ? '35-44' : idade < 60 ? '45-59' : '60+';
}

function tipoDenunciaParaInterface(valor) {
    return valor === 'ARTIGO' ? 'ARTICLE' : valor === 'COMENTARIO_BLOG' ? 'COMMENT'
        : valor === 'DISCUSSAO' ? 'DISCUSSION' : valor === 'RESPOSTA_FORUM' ? 'FORUM_REPLY'
            : valor === 'MENSAGEM' ? 'MESSAGE' : 'ACCOUNT';
}

function converterParaDataIso(valor) {
    if (!valor) return null;
    return new Date(`${String(valor).replace(' ', 'T')}-03:00`).toISOString();
}

function interpretarDataHora(valor) {
    if (typeof valor !== 'string' || !valor.trim()) throw erroHttp(422, 'Informe uma data e hora válidas.');
    const texto = valor.trim();
    const localDateTime = texto.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2}))?$/);
    const date = new Date(localDateTime
        ? `${localDateTime[1]}T${localDateTime[2]}:${localDateTime[3] || '00'}-03:00`
        : texto);
    if (Number.isNaN(date.getTime())) throw erroHttp(422, 'Informe uma data e hora válidas.');
    return new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
    }).format(date);
}

const porta = Number(process.env.PORT || process.env.API_PORT || 3001);
const host = process.env.API_HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');

async function prepararFuncionalidadesSeguranca() {
    await pool.query(`CREATE TABLE IF NOT EXISTS controle_tentativa_login (
        email varchar(180) NOT NULL PRIMARY KEY,
        tentativas_falhas tinyint unsigned NOT NULL DEFAULT 0,
        bloqueada tinyint(1) NOT NULL DEFAULT 0,
        atualizado_em datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await pool.query(`CREATE TABLE IF NOT EXISTS token_redefinicao_senha (
        id_token bigint NOT NULL AUTO_INCREMENT PRIMARY KEY,
        id_usuario int NOT NULL,
        hash_token char(64) NOT NULL,
        expira_em datetime NOT NULL,
        usado_em datetime DEFAULT NULL,
        data_criacao datetime NOT NULL DEFAULT current_timestamp(),
        UNIQUE KEY uk_token_redefinicao_hash (hash_token),
        KEY idx_token_redefinicao_usuario (id_usuario),
        CONSTRAINT fk_token_redefinicao_usuario FOREIGN KEY (id_usuario)
            REFERENCES usuario (id_usuario) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await pool.query(`CREATE TABLE IF NOT EXISTS solicitacao_ajuda (
        id_solicitacao bigint NOT NULL AUTO_INCREMENT PRIMARY KEY,
        nome varchar(150) NOT NULL,
        email varchar(180) NOT NULL,
        assunto varchar(160) NOT NULL,
        hash_verificacao char(64) DEFAULT NULL,
        hash_acesso char(64) DEFAULT NULL,
        expira_em datetime DEFAULT NULL,
        verificado tinyint(1) NOT NULL DEFAULT 0,
        status enum('ABERTA', 'FINALIZADA') NOT NULL DEFAULT 'ABERTA',
        finalizada_em datetime DEFAULT NULL,
        email_verificado_em datetime DEFAULT NULL,
        data_criacao datetime NOT NULL DEFAULT current_timestamp(),
        atualizado_em datetime NOT NULL DEFAULT current_timestamp(),
        KEY idx_solicitacao_ajuda_status_data (verificado, atualizado_em)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await pool.query(`CREATE TABLE IF NOT EXISTS mensagem_ajuda (
        id_mensagem bigint NOT NULL AUTO_INCREMENT PRIMARY KEY,
        id_solicitacao bigint NOT NULL,
        remetente enum('USUARIO', 'ADMIN', 'SISTEMA') NOT NULL,
        conteudo text NOT NULL,
        data_criacao datetime NOT NULL DEFAULT current_timestamp(),
        lida_em datetime DEFAULT NULL,
        KEY idx_mensagem_ajuda_solicitacao (id_solicitacao, id_mensagem),
        CONSTRAINT fk_mensagem_ajuda_solicitacao FOREIGN KEY (id_solicitacao)
            REFERENCES solicitacao_ajuda (id_solicitacao) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await pool.query('ALTER TABLE denuncia ADD COLUMN IF NOT EXISTS evidencia_chave varchar(255) DEFAULT NULL');
    await pool.query("ALTER TABLE solicitacao_ajuda ADD COLUMN IF NOT EXISTS status enum('ABERTA', 'FINALIZADA') NOT NULL DEFAULT 'ABERTA'");
    await pool.query('ALTER TABLE solicitacao_ajuda ADD COLUMN IF NOT EXISTS finalizada_em datetime DEFAULT NULL');
    await pool.query('ALTER TABLE solicitacao_ajuda ADD COLUMN IF NOT EXISTS email_verificado_em datetime DEFAULT NULL');
    await pool.query("ALTER TABLE mensagem_ajuda MODIFY COLUMN remetente enum('USUARIO', 'ADMIN', 'SISTEMA') NOT NULL");
    await pool.query('ALTER TABLE mensagem_ajuda ADD COLUMN IF NOT EXISTS lida_em datetime DEFAULT NULL');
    await pool.query("ALTER TABLE categoria MODIFY COLUMN escopo enum('ARTIGO', 'DISCUSSAO', 'EVENTO') NOT NULL");
    await pool.query('ALTER TABLE palestra_evento ADD COLUMN IF NOT EXISTS id_categoria int(11) DEFAULT NULL AFTER titulo');
    await pool.query("INSERT IGNORE INTO categoria (escopo, nome) VALUES ('EVENTO', 'Encontros')");
    const [[categoriaInicial]] = await pool.query(
        "SELECT id_categoria FROM categoria WHERE escopo = 'EVENTO' AND nome = 'Encontros' LIMIT 1"
    );
    if (categoriaInicial) {
        await pool.execute(
            'UPDATE palestra_evento SET id_categoria = ? WHERE id_categoria IS NULL',
            [categoriaInicial.id_categoria]
        );
    }
    const [[restricaoCategoriaEvento]] = await pool.query(
        `SELECT COUNT(*) AS total FROM information_schema.REFERENTIAL_CONSTRAINTS
         WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'palestra_evento'
           AND CONSTRAINT_NAME = 'fk_evento_categoria'`
    );
    if (Number(restricaoCategoriaEvento.total) === 0) {
        await pool.query(
            `ALTER TABLE palestra_evento ADD CONSTRAINT fk_evento_categoria
             FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria) ON DELETE SET NULL`
        );
    }
}

try {
    validarConfiguracaoSessao();
    await pool.query('SELECT 1');
    await prepararFuncionalidadesSeguranca();
    await pool.query('SELECT 1 FROM categoria WHERE escopo IN (\'ARTIGO\', \'DISCUSSAO\', \'EVENTO\') LIMIT 1');
    await pool.query('SELECT 1 FROM fila_tarefa LIMIT 1');
    await pool.query('SELECT id_categoria, modalidade, capacidade_maxima, requer_aprovacao FROM palestra_evento LIMIT 0');
    await pool.query('SELECT status FROM inscricao_evento LIMIT 0');
    await pool.query('SELECT status_solicitacao, id_solicitante, id_destinatario, data_leitura FROM conversa LIMIT 0');
    await pool.query('SELECT data_leitura FROM inscricao_evento LIMIT 0');
    await pool.query('SELECT id_notificacao_conversa FROM notificacao_conversa LIMIT 0');
    await pool.query('SELECT id_notificacao_denuncia FROM notificacao_denuncia LIMIT 0');
    await pool.query('SELECT id_discussao, id_usuario, tipo_reacao FROM reacao_discussao LIMIT 0');
    await garantirPastaArmazenamento();
    await processarFilaExclusao();
    await limparVerificacoesEmailExpiradas();
    await processarFilaExclusao();
    await processarFilaEmail();
    if (!emailConfigurado()) {
        console.warn('SMTP não configurado. Códigos de confirmação não serão enviados e notificações de decisão permanecerão na fila.');
    }
    setInterval(() => {
        processarFilaExclusao().catch((erro) => console.error('Falha na rotina de descarte de laudos:', erro));
        limparVerificacoesEmailExpiradas().catch((erro) => console.error('Falha ao limpar candidaturas de e-mail expiradas:', erro));
        processarFilaEmail().catch((erro) => console.error('Falha ao processar a fila de e-mails:', erro));
    }, 60_000).unref();
    app.listen(porta, host, () => {
        console.log(`API Super TEAM disponível em http://${host}:${porta}`);
    });
} catch (erro) {
    console.error('Não foi possível iniciar a API. Confira backend/.env, MariaDB e o esquema do banco:', erro);
    process.exitCode = 1;
}
