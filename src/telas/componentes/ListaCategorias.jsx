import { useEffect, useState } from 'react';
import { Paginacao } from './Paginacao.jsx';

const CATEGORIAS_POR_PAGINA = 8;

export function ListaCategorias({
    itens,
    selecionado,
    aoSelecionar,
    rotulo,
    somenteLeitura = false,
    classe = '',
    contagens = {},
    rotuloContagem = 'publicações',
    mostrarPesquisa = false
}) {
    const [consulta, setConsulta] = useState('');
    const [pagina, setPagina] = useState(1);
    const categoriasFiltradas = itens.filter((item) => item
        .toLocaleLowerCase('pt-BR')
        .includes(consulta.trim().toLocaleLowerCase('pt-BR')));
    const paginas = Math.ceil(categoriasFiltradas.length / CATEGORIAS_POR_PAGINA);
    const categoriasVisiveis = categoriasFiltradas.slice(
        (pagina - 1) * CATEGORIAS_POR_PAGINA,
        pagina * CATEGORIAS_POR_PAGINA
    );

    useEffect(() => setPagina(1), [consulta]);
    useEffect(() => {
        if (pagina > paginas && paginas > 0) setPagina(paginas);
    }, [pagina, paginas]);

    return <section className={`category-browser ${classe}`}>
        {(itens.length > CATEGORIAS_POR_PAGINA || mostrarPesquisa) && <label className="search-field category-search">
            <span className="material-symbols-outlined" aria-hidden="true">search</span>
            <input
                type="search"
                aria-label={`Pesquisar ${rotulo.toLocaleLowerCase('pt-BR')}`}
                placeholder="Pesquisar categorias"
                value={consulta}
                onChange={(evento) => setConsulta(evento.target.value)}
            />
        </label>}
        <div className={somenteLeitura ? 'category-chip-list' : 'category-filter-list'} role={somenteLeitura ? 'list' : 'group'} aria-label={rotulo}>
            {categoriasVisiveis.map((item) => {
                const quantidade = contagens[item];
                if (somenteLeitura && !aoSelecionar) return <span className="category-chip" role="listitem" key={item}>{item}</span>;
                if (somenteLeitura) return <button
                    className={`category-chip category-chip-button${selecionado === item ? ' selected' : ''}`}
                    type="button"
                    aria-pressed={selecionado === item}
                    key={item}
                    onClick={() => aoSelecionar(item)}
                >{item}</button>;
                return <button
                    className={`category-filter${selecionado === item ? ' selected' : ''}`}
                    type="button"
                    aria-pressed={selecionado === item}
                    key={item}
                    onClick={() => aoSelecionar(item)}
                >
                    <span>{item}</span>
                    {Number.isFinite(quantidade) && <small aria-label={`${quantidade} ${rotuloContagem}`}>{quantidade}</small>}
                </button>;
            })}
        </div>
        <Paginacao pagina={pagina} paginas={paginas} aoMudarPagina={setPagina} rotulo={rotulo} />
        {categoriasFiltradas.length === 0 && <p className="empty-panel">{itens.length ? 'Nenhuma categoria encontrada.' : 'Nenhuma categoria cadastrada.'}</p>}
    </section>;
}
