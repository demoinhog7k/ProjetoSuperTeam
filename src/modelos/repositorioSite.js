const nomesColecoes = [
    'articles',
    'discussions',
    'events',
    'members',
    'conversations',
    'articleCategories',
    'discussionCategories',
    'eventCategories',
    'applications',
    'reports',
    'auditEvents'
];

export const repository = Object.fromEntries(nomesColecoes.map((nome) => [nome, []]));
repository.articleSaves = new Set();

export function substituirRepositorio(dados = {}) {
    for (const nome of nomesColecoes) {
        const values = Array.isArray(dados[nome]) ? dados[nome] : [];
        repository[nome].splice(0, repository[nome].length, ...values);
    }
    repository.articleSaves = new Set(Array.isArray(dados.articleSaves) ? dados.articleSaves : []);
}

export function substituirConversas(conversas = []) {
    const novasConversas = Array.isArray(conversas) ? conversas : [];
    const mudou = repository.conversations.length !== novasConversas.length
        || repository.conversations.some((atual, indice) => {
            const nova = novasConversas[indice];
            return atual.id !== nova.id
                || atual.name !== nova.name
                || atual.preview !== nova.preview
                || atual.messages.length !== nova.messages.length
                || atual.messages.some((mensagem, indiceMensagem) => {
                    const novaMensagem = nova.messages[indiceMensagem];
                    return mensagem.id !== novaMensagem.id
                        || mensagem.from !== novaMensagem.from
                        || mensagem.body !== novaMensagem.body
                        || mensagem.time !== novaMensagem.time;
                });
        });
    if (!mudou) return false;
    repository.conversations.splice(
        0,
        repository.conversations.length,
        ...novasConversas
    );
    return true;
}

export function limparRepositorio() {
    substituirRepositorio();
}
