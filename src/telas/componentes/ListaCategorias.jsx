import { useState } from 'react';

const CATEGORIAS_INICIAIS = 8;

export function ListaCategorias({
    itens,
    selecionado,
    aoSelecionar,
    rotulo,
    somenteLeitura = false,
    classe = '',
    contagens = {},
    rotuloContagem = 'publicações'
}) {
    const [consulta, setConsulta] = useState('');
    const [mostrarTodas, setMostrarTodas] = useState(false);
    const categoriasFiltradas = itens.filter((item) => item
        .toLocaleLowerCase('pt-BR')
        .includes(consulta.trim().toLocaleLowerCase('pt-BR')));
    const categoriasVisiveis = mostrarTodas
        ? categoriasFiltradas
        : categoriasFiltradas.slice(0, CATEGORIAS_INICIAIS);

    return <section className={`category-browser ${classe}`}>
        {itens.length > CATEGORIAS_INICIAIS && <label className="search-field category-search">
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
                if (somenteLeitura) return <span className="category-chip" role="listitem" key={item}>{item}</span>;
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
        {categoriasFiltradas.length > CATEGORIAS_INICIAIS && <button
            className="category-show-more"
            type="button"
            aria-expanded={mostrarTodas}
            onClick={() => setMostrarTodas((atual) => !atual)}
        >{mostrarTodas ? 'Mostrar menos categorias' : `Mostrar mais ${categoriasFiltradas.length - CATEGORIAS_INICIAIS} categorias`}</button>}
        {categoriasFiltradas.length === 0 && <p className="empty-panel">{itens.length ? 'Nenhuma categoria encontrada.' : 'Nenhuma categoria cadastrada.'}</p>}
    </section>;
}
