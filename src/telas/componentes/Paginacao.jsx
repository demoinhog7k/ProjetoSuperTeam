export function Paginacao({ pagina, paginas, aoMudarPagina, rotulo = 'lista' }) {
    if (paginas <= 1) return null;
    const numeros = Array.from({ length: paginas }, (_, indice) => indice + 1)
        .filter((numero) => numero === 1 || numero === paginas || Math.abs(numero - pagina) <= 1);

    return <nav className="pagination" aria-label={`Paginação de ${rotulo}`}>
        <button type="button" onClick={() => aoMudarPagina(pagina - 1)} disabled={pagina === 1} aria-label="Página anterior">
            <span aria-hidden="true">←</span><span>Anterior</span>
        </button>
        {numeros.map((numero, indice) => (
            <span className="pagination-page-wrap" key={numero}>
                {indice > 0 && numero - numeros[indice - 1] > 1 && <span aria-hidden="true">…</span>}
                <button type="button" className={numero === pagina ? 'active' : ''} aria-current={numero === pagina ? 'page' : undefined} onClick={() => aoMudarPagina(numero)}>
                    {numero}
                </button>
            </span>
        ))}
        <button type="button" onClick={() => aoMudarPagina(pagina + 1)} disabled={pagina === paginas} aria-label="Próxima página">
            <span>Próxima</span><span aria-hidden="true">→</span>
        </button>
    </nav>;
}
