import crypto from 'node:crypto';

export const COOKIE_SESSAO = 'superteam_session';
const DURACAO_SESSAO_MS = 8 * 60 * 60 * 1000;

function segredoSessao() {
    const segredo = process.env.SESSION_SECRET;
    if (!segredo || Buffer.byteLength(segredo, 'utf8') < 32) {
        throw new Error('SESSION_SECRET deve ter pelo menos 32 bytes e precisa permanecer estável entre reinicializações.');
    }
    return segredo;
}

export function validarConfiguracaoSessao() {
    segredoSessao();
}

export function senhaForte(senha) {
    return typeof senha === 'string'
        && /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,200}$/.test(senha);
}

export function gerarHashCodigo(codigo) {
    return crypto.createHmac('sha256', segredoSessao()).update(String(codigo)).digest('hex');
}

export function verificarHashCodigo(codigo, hashEsperado) {
    if (!/^[a-f0-9]{64}$/.test(String(hashEsperado || ''))) return false;
    const hashRecebido = Buffer.from(gerarHashCodigo(codigo), 'hex');
    const hashArmazenado = Buffer.from(hashEsperado, 'hex');
    return crypto.timingSafeEqual(hashRecebido, hashArmazenado);
}

export async function gerarHashSenha(senha) {
    const sal = crypto.randomBytes(16);
    const chaveDerivada = await new Promise((resolver, rejeitar) => {
        crypto.scrypt(senha, sal, 64, { N: 16384, r: 8, p: 1 }, (erro, chave) => {
            if (erro) rejeitar(erro);
            else resolver(chave);
        });
    });
    return `scrypt$16384$8$1$${sal.toString('hex')}$${chaveDerivada.toString('hex')}`;
}

export async function verificarSenha(senha, senhaCodificada) {
    const [esquema, n, r, p, salHex, chaveHex] = String(senhaCodificada).split('$');
    if (esquema !== 'scrypt' || !salHex || !chaveHex) return false;
    const chaveEsperada = Buffer.from(chaveHex, 'hex');
    const chaveCalculada = await new Promise((resolver, rejeitar) => {
        crypto.scrypt(senha, Buffer.from(salHex, 'hex'), chaveEsperada.length, {
            N: Number(n),
            r: Number(r),
            p: Number(p)
        }, (erro, chave) => {
            if (erro) rejeitar(erro);
            else resolver(chave);
        });
    });
    return chaveCalculada.length === chaveEsperada.length
        && crypto.timingSafeEqual(chaveCalculada, chaveEsperada);
}

export function criarTokenSessao(idUsuario, agora = Date.now()) {
    const carga = Buffer.from(JSON.stringify({
        id: Number(idUsuario),
        criadoEm: agora,
        expiraEm: agora + DURACAO_SESSAO_MS
    })).toString('base64url');
    const assinatura = crypto.createHmac('sha256', segredoSessao()).update(carga).digest('base64url');
    return `${carga}.${assinatura}`;
}

export function verificarTokenSessao(token, agora = Date.now()) {
    if (typeof token !== 'string') return null;
    const partes = token.split('.');
    if (partes.length !== 2 || !/^[A-Za-z0-9_-]+$/.test(partes[0]) || !/^[A-Za-z0-9_-]+$/.test(partes[1])) return null;

    const assinaturaEsperada = crypto.createHmac('sha256', segredoSessao()).update(partes[0]).digest();
    let assinaturaRecebida;
    try {
        assinaturaRecebida = Buffer.from(partes[1], 'base64url');
    } catch {
        return null;
    }
    if (assinaturaRecebida.length !== assinaturaEsperada.length
        || !crypto.timingSafeEqual(assinaturaRecebida, assinaturaEsperada)) return null;

    let carga;
    try {
        carga = JSON.parse(Buffer.from(partes[0], 'base64url').toString('utf8'));
    } catch {
        return null;
    }
    if (!Number.isSafeInteger(carga.id) || carga.id < 1
        || !Number.isSafeInteger(carga.criadoEm)
        || !Number.isSafeInteger(carga.expiraEm)
        || carga.criadoEm > agora
        || carga.expiraEm <= agora
        || carga.expiraEm - carga.criadoEm !== DURACAO_SESSAO_MS) return null;
    return carga.id;
}

export function opcoesCookieSessao() {
    return {
        httpOnly: true,
        secure: process.env.SESSION_COOKIE_SECURE === 'true',
        sameSite: 'strict',
        path: '/',
        maxAge: DURACAO_SESSAO_MS
    };
}

export function interpretarCookies(cabecalho = '') {
    const cookies = new Map();
    for (const parte of cabecalho.split(';')) {
        const indice = parte.indexOf('=');
        if (indice < 0) continue;
        const chave = parte.slice(0, indice).trim();
        const valor = parte.slice(indice + 1).trim();
        try {
            cookies.set(chave, decodeURIComponent(valor));
        } catch {
            continue;
        }
    }
    return cookies;
}

