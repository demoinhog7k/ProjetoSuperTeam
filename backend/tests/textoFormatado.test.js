import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizarTextoFormatado } from '../src/dominio/textoFormatado.js';

test('preserva cores hex personalizadas e cores RGB geradas pelo editor', () => {
    const textoHex = sanitizarTextoFormatado('<font color="#ff00aa">personalizada</font>');
    const textoRgb = sanitizarTextoFormatado('<span style="color: rgb(12, 34, 56)">rgb</span>');

    assert.match(textoHex, /style="[^"]*color:\s*#ff00aa/i);
    assert.match(textoRgb, /style="[^"]*color:\s*#0c2238/i);
});

test('remove estilos de cor inválidos, CSS não permitido e scripts', () => {
    const html = sanitizarTextoFormatado(
        '<span style="color: red; background-image: url(javascript:alert(1))">seguro</span><script>alert(1)</script>'
    );

    assert.match(html, /seguro/);
    assert.doesNotMatch(html, /javascript|background-image|color:\s*red|<script/i);
});
