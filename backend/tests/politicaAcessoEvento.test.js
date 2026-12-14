import assert from 'node:assert/strict';
import test from 'node:test';
import { linkAcessoEventoVisivel } from '../src/dominio/politicaAcessoEvento.js';

const linkAcesso = 'https://exemplo.test/evento';

test('não expõe link de evento sujeito a aprovação antes da confirmação', () => {
    assert.equal(linkAcessoEventoVisivel({
        status: 'AGENDADO',
        modalidade: 'ONLINE',
        linkAcesso,
        ehAdministrador: false,
        requerAprovacao: true,
        statusInscricao: 'PENDENTE'
    }), '');
});

test('expõe link a participante confirmado, evento sem aprovação e administrador', () => {
    const base = {
        status: 'AGENDADO',
        modalidade: 'ONLINE',
        linkAcesso,
        ehAdministrador: false,
        requerAprovacao: true,
        statusInscricao: 'CONFIRMADA'
    };

    assert.equal(linkAcessoEventoVisivel(base), linkAcesso);
    assert.equal(linkAcessoEventoVisivel({ ...base, statusInscricao: null, requerAprovacao: false }), linkAcesso);
    assert.equal(linkAcessoEventoVisivel({ ...base, statusInscricao: 'PENDENTE', ehAdministrador: true }), linkAcesso);
});

test('não expõe link para evento presencial, cancelado ou sem link cadastrado', () => {
    const base = {
        status: 'AGENDADO',
        modalidade: 'ONLINE',
        linkAcesso,
        ehAdministrador: true,
        requerAprovacao: false,
        statusInscricao: null
    };

    assert.equal(linkAcessoEventoVisivel({ ...base, modalidade: 'PRESENCIAL' }), '');
    assert.equal(linkAcessoEventoVisivel({ ...base, status: 'CANCELADO' }), '');
    assert.equal(linkAcessoEventoVisivel({ ...base, linkAcesso: null }), '');
});
