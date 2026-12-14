export async function solicitarApi(caminho, opcoes = {}) {
    const headers = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...opcoes.headers
    };
    let corpo;
    if (opcoes.body instanceof FormData) {
        corpo = opcoes.body;
    } else if (opcoes.body !== undefined) {
        headers['Content-Type'] = 'application/json';
        corpo = JSON.stringify(opcoes.body);
    }

    let respostaHttp;
    try {
        respostaHttp = await fetch(caminho.startsWith('/api/') ? caminho : `/api${caminho}`, {
            method: opcoes.method || 'GET',
            headers,
            body: corpo,
            credentials: 'same-origin'
        });
    } catch {
        throw new Error('Não foi possível conectar à API. Verifique se o servidor Node e o MariaDB estão ativos.');
    }

    if (respostaHttp.status === 204) return null;
    const resultado = await respostaHttp.json().catch(() => null);
    if (!respostaHttp.ok) {
        const erro = new Error(resultado?.error || `A API respondeu com erro ${respostaHttp.status}.`);
        erro.status = respostaHttp.status;
        Object.assign(erro, resultado);
        throw erro;
    }
    return resultado;
}

export async function solicitarArquivoApi(caminho) {
    let respostaHttp;
    try {
        respostaHttp = await fetch(caminho.startsWith('/api/') ? caminho : `/api${caminho}`, {
            headers: {
                Accept: 'application/pdf, image/png, image/jpeg',
                'X-Requested-With': 'XMLHttpRequest'
            },
            credentials: 'same-origin'
        });
    } catch {
        throw new Error('Não foi possível conectar à API para abrir o laudo.');
    }

    if (!respostaHttp.ok) {
        const resultado = await respostaHttp.json().catch(() => null);
        throw new Error(resultado?.error || `A API respondeu com erro ${respostaHttp.status}.`);
    }

    const blob = await respostaHttp.blob();
    return { blob, contentType: respostaHttp.headers.get('Content-Type') || blob.type };
}
