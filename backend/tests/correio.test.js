import test from 'node:test';
import assert from 'node:assert/strict';
import { formatarEmailHtml } from '../src/infraestrutura/correio.js';

test('formata o texto do e-mail com parágrafos e links seguros', () => {
    const html = formatarEmailHtml('Olá!\n\nAcesse https://superteam.example/ajuda?etapa=1&origem=email.');

    assert.match(html, /<p[^>]*>Olá!<\/p>/);
    assert.match(html, /href="https:\/\/superteam\.example\/ajuda\?etapa=1&amp;origem=email"/);
    assert.match(html, /<\/a>\./);
});

test('escapa conteúdo fornecido pelo usuário no modelo HTML', () => {
    const html = formatarEmailHtml('<script>alert("x")</script>');

    assert.match(html, /&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt;/);
    assert.doesNotMatch(html, /<script>/);
});
