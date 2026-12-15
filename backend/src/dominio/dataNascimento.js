export function interpretarDataNascimento(valor) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
    const data = new Date(`${valor}T00:00:00Z`);
    if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== valor) return null;
    return data;
}

export function calcularIdade(dataNascimento, hoje = new Date()) {
    let idade = hoje.getUTCFullYear() - dataNascimento.getUTCFullYear();
    const aniversarioAindaNaoOcorreu =
        hoje.getUTCMonth() < dataNascimento.getUTCMonth()
        || (hoje.getUTCMonth() === dataNascimento.getUTCMonth() && hoje.getUTCDate() < dataNascimento.getUTCDate());
    if (aniversarioAindaNaoOcorreu) idade -= 1;
    return idade;
}
