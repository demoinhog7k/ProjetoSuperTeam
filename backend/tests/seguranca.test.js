import assert from 'node:assert/strict';
import test from 'node:test';
import {
    gerarHashSenha,
    verificarSenha,
    criarTokenSessao,
    verificarTokenSessao,
    gerarHashCodigo,
    verificarHashCodigo,
    validarConfiguracaoSessao,
    opcoesCookieSessao,
    senhaForte
} from '../src/dominio/seguranca.js';
import { middlewareSessao } from '../src/middlewares/autenticacao.js';

const DURACAO_SESSAO_MS = 8 * 60 * 60 * 1000;
process.env.SESSION_SECRET = 'segredo-de-teste-com-mais-de-trinta-e-dois-bytes';

test('a configuração exige segredo de sessão com pelo menos 32 bytes', () => {
    const segredoOriginal = process.env.SESSION_SECRET;
    try {
        delete process.env.SESSION_SECRET;
        assert.throws(validarConfiguracaoSessao, /SESSION_SECRET/);
        process.env.SESSION_SECRET = 'x'.repeat(32);
        assert.doesNotThrow(validarConfiguracaoSessao);
    } finally {
        process.env.SESSION_SECRET = segredoOriginal;
    }
});

test('o token assinado expira exatamente após oito horas', () => {
    const agora = 1_800_000_000_000;
    const token = criarTokenSessao(7, agora);
    const opcoesCookie = opcoesCookieSessao();

    assert.equal(verificarTokenSessao(token, agora), 7);
    assert.equal(verificarTokenSessao(token, agora + DURACAO_SESSAO_MS - 1), 7);
    assert.equal(verificarTokenSessao(token, agora + DURACAO_SESSAO_MS), null);
    assert.equal(opcoesCookie.maxAge, DURACAO_SESSAO_MS);
    assert.equal(opcoesCookie.httpOnly, true);
    assert.equal(opcoesCookie.sameSite, 'strict');
});

test('o token de sessão rejeita assinatura alterada', () => {
    const token = criarTokenSessao(7);
    const [carga, assinatura] = token.split('.');
    const assinaturaAlterada = `${assinatura[0] === 'A' ? 'B' : 'A'}${assinatura.slice(1)}`;

    assert.equal(verificarTokenSessao(`${carga}.${assinaturaAlterada}`), null);
});

test('o middleware carrega somente uma conta ativa verificada', async () => {
    let consulta;
    let parametros;
    const pool = {
        async execute(consultaSql, valores) {
            consulta = consultaSql;
            parametros = valores;
            return [[{
                id_usuario: 7,
                nome: 'Pessoa',
                nome_social: null,
                email: 'pessoa@example.test',
                papel: 'MEMBRO',
                status_conta: 'ATIVO',
                email_verificado: 1
            }]];
        }
    };
    const token = criarTokenSessao(7, Date.now() - 60_000);
    const req = { headers: { cookie: `superteam_session=${token}` } };
    let cookieRenovado;
    const res = {
        clearCookie() { assert.fail('Uma sessão válida não deve limpar o cookie.'); },
        cookie(...args) { cookieRenovado = args; }
    };
    let nextCalled = false;

    await middlewareSessao(pool)(req, res, () => { nextCalled = true; });

    assert.equal(parametros[0], 7);
    assert.match(consulta, /status_conta/);
    assert.doesNotMatch(consulta, /sessao_autenticacao/);
    assert.equal(req.user.id_usuario, 7);
    assert.equal(req.user.perfil, 'MEMBRO');
    assert.equal(cookieRenovado[0], 'superteam_session');
    assert.equal(verificarTokenSessao(cookieRenovado[1]), 7);
    assert.ok(JSON.parse(Buffer.from(cookieRenovado[1].split('.')[0], 'base64url').toString()).expiraEm
        > JSON.parse(Buffer.from(token.split('.')[0], 'base64url').toString()).expiraEm);
    assert.equal(nextCalled, true);
});

test('token inválido limpa o cookie sem consultar tabela de sessões', async () => {
    const token = `${criarTokenSessao(7)}.alterado`;
    let consultouBanco = false;
    const pool = {
        async execute() {
            consultouBanco = true;
            return [[]];
        }
    };
    const req = { headers: { cookie: `superteam_session=${token}` } };
    let clearedCookie;
    let nextCalled = false;
    const res = { clearCookie(...args) { clearedCookie = args; } };

    await middlewareSessao(pool)(req, res, () => { nextCalled = true; });

    assert.equal(consultouBanco, false);
    assert.equal(clearedCookie[0], 'superteam_session');
    assert.equal(nextCalled, true);
});

test('o código de e-mail é comparado por hash HMAC', () => {
    const hash = gerarHashCodigo('123456');
    assert.equal(verificarHashCodigo('123456', hash), true);
    assert.equal(verificarHashCodigo('654321', hash), false);
});

test('a senha pode ser gerada e verificada', async () => {
    const senhaCodificada = await gerarHashSenha('senha-segura-123');

    assert.equal(await verificarSenha('senha-segura-123', senhaCodificada), true);
    assert.equal(await verificarSenha('senha-incorreta', senhaCodificada), false);
});

test('a validação de senha exige os quatro grupos e limita o tamanho', () => {
    assert.equal(senhaForte('Aa1!bcde'), true);
    assert.equal(senhaForte('a1!bcdef'), false);
    assert.equal(senhaForte('A1!BCDEF'), false);
    assert.equal(senhaForte('Aa!bcdef'), false);
    assert.equal(senhaForte('Aa1bcdef'), false);
    assert.equal(senhaForte(`Aa1!${'b'.repeat(197)}`), false);
});
