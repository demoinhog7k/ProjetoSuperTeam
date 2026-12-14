import test from 'node:test';
import assert from 'node:assert/strict';
import { solicitarApi, solicitarArquivoApi } from '../../src/modelos/clienteApi.js';

test('solicitarApi envia JSON usando o corpo e a resposta corretos', async () => {
    const fetchOriginal = globalThis.fetch;
    let requisicao;
    globalThis.fetch = async (url, opcoes) => {
        requisicao = { url, opcoes };
        return new Response(JSON.stringify({ autenticado: true }), {
            headers: { 'Content-Type': 'application/json' }
        });
    };

    try {
        const resultado = await solicitarApi('/auth/login', {
            method: 'POST',
            body: { email: 'membro@example.com' }
        });

        assert.equal(requisicao.url, '/api/auth/login');
        assert.equal(requisicao.opcoes.body, '{"email":"membro@example.com"}');
        assert.equal(requisicao.opcoes.credentials, 'same-origin');
        assert.deepEqual(resultado, { autenticado: true });
    } finally {
        globalThis.fetch = fetchOriginal;
    }
});

test('solicitarArquivoApi retorna o arquivo e o tipo MIME', async () => {
    const fetchOriginal = globalThis.fetch;
    globalThis.fetch = async () => new Response(new Uint8Array([37, 80, 68, 70]), {
        headers: { 'Content-Type': 'application/pdf' }
    });

    try {
        const resultado = await solicitarArquivoApi('/admin/applications/1/document');

        assert.equal(resultado.contentType, 'application/pdf');
        assert.deepEqual([...new Uint8Array(await resultado.blob.arrayBuffer())], [37, 80, 68, 70]);
    } finally {
        globalThis.fetch = fetchOriginal;
    }
});
