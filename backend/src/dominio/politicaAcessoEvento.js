export function linkAcessoEventoVisivel({
    status,
    modalidade,
    linkAcesso,
    ehAdministrador,
    requerAprovacao,
    statusInscricao
}) {
    if (status !== 'AGENDADO' || modalidade === 'PRESENCIAL' || !linkAcesso) return '';
    if (ehAdministrador || !requerAprovacao || statusInscricao === 'CONFIRMADA') return linkAcesso;
    return '';
}
