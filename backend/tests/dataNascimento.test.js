import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularIdade, interpretarDataNascimento } from '../src/dominio/dataNascimento.js';

test('interpreta somente datas reais no formato YYYY-MM-DD', () => {
    assert.equal(interpretarDataNascimento('2020-02-29')?.toISOString(), '2020-02-29T00:00:00.000Z');
    assert.equal(interpretarDataNascimento('2021-02-29'), null);
    assert.equal(interpretarDataNascimento('28/02/2000'), null);
});

test('calcula a idade considerando se o aniversário já ocorreu', () => {
    const nascimento = interpretarDataNascimento('2000-06-15');
    assert.equal(calcularIdade(nascimento, new Date('2026-06-14T12:00:00Z')), 25);
    assert.equal(calcularIdade(nascimento, new Date('2026-06-15T12:00:00Z')), 26);
});
