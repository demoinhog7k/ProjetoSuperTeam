const nomesColecoes = [
    'articles',
    'discussions',
    'events',
    'members',
    'conversations',
    'articleCategories',
    'discussionCategories',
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

export function limparRepositorio() {
    substituirRepositorio();
}
