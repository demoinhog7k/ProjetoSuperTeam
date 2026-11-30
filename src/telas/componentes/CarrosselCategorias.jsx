import { useEffect, useRef, useState } from 'react';

export function CarrosselCategorias({
    itens,
    selecionado,
    aoSelecionar,
    rotulo,
    somenteLeitura = false,
    classe = ''
}) {
    const trilhoRef = useRef(null);
    const [podeVoltar, definirPodeVoltar] = useState(false);
    const [podeAvancar, definirPodeAvancar] = useState(false);
    const assinaturaItens = itens.join('\u0000');

    useEffect(() => {
        const trilho = trilhoRef.current;
        if (!trilho) return undefined;

        const atualizarControles = () => {
            definirPodeVoltar(trilho.scrollLeft > 1);
            definirPodeAvancar(trilho.scrollLeft + trilho.clientWidth < trilho.scrollWidth - 1);
        };
        const observador = typeof ResizeObserver === 'undefined'
            ? null
            : new ResizeObserver(atualizarControles);

        trilho.addEventListener('scroll', atualizarControles);
        window.addEventListener('resize', atualizarControles);
        observador?.observe(trilho);
        Array.from(trilho.children).forEach((item) => observador?.observe(item));
        atualizarControles();

        return () => {
            trilho.removeEventListener('scroll', atualizarControles);
            window.removeEventListener('resize', atualizarControles);
            observador?.disconnect();
        };
    }, [assinaturaItens]);

    const moverTrilho = (direcao) => {
        const trilho = trilhoRef.current;
        if (trilho) trilho.scrollBy({ left: direcao * trilho.clientWidth * 0.75, behavior: 'smooth' });
    };

    return <div className={`category-carousel ${classe}`} role="group" aria-label={rotulo}>
        <button className="category-carousel-control" type="button" aria-label="Ver categorias anteriores" disabled={!podeVoltar} onClick={() => moverTrilho(-1)}>
            <span aria-hidden="true">‹</span>
        </button>
        <div className="category-carousel-track" ref={trilhoRef} tabIndex="0">
            {itens.map((item) => somenteLeitura
                ? <span className="category-chip" key={item}>{item}</span>
                : <button
                    className={`category-filter${selecionado === item ? ' selected' : ''}`}
                    type="button"
                    aria-pressed={selecionado === item}
                    key={item}
                    onClick={() => aoSelecionar(item)}
                >{item}</button>)}
        </div>
        <button className="category-carousel-control" type="button" aria-label="Ver próximas categorias" disabled={!podeAvancar} onClick={() => moverTrilho(1)}>
            <span aria-hidden="true">›</span>
        </button>
    </div>;
}
