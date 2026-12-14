import { useEffect, useRef, useState } from 'react';
import { solicitarApi } from '../../modelos/clienteApi.js';

export function EditorTextoFormatado({ id: identificador, name: nome, label: rotulo, value: valor, onChange: aoAlterar, placeholder: textoOrientativo, tamanhoMaximo = 200000 }) {
    const editorRef = useRef(null);
    const fileRef = useRef(null);
    const selecaoRef = useRef(null);
    const [erro, definirErro] = useState('');
    const [tamanhoFonte, setTamanhoFonte] = useState('');
    const [tituloAtivo, setTituloAtivo] = useState(false);
    const [subtituloAtivo, setSubtituloAtivo] = useState(false);
    const [corTexto, setCorTexto] = useState('#29383d');

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== valor) {
            editorRef.current.innerHTML = valor || '';
        }
    }, [valor]);

    const syncValue = () => {
        const html = editorRef.current?.innerHTML || '';
        const textLength = editorRef.current?.textContent?.trim().length || 0;
        if (textLength > tamanhoMaximo) {
            definirErro(`O conteúdo deve ter no máximo ${tamanhoMaximo} caracteres de texto.`);
            return;
        }
        definirErro('');
        aoAlterar(html);
    };

    const atualizarEstadoBloco = () => {
        const editor = editorRef.current;
        const selecao = window.getSelection();
        let no = selecao?.anchorNode || null;
        if (no?.nodeType === Node.TEXT_NODE) no = no.parentElement;
        while (no && no !== editor && no.nodeType === Node.ELEMENT_NODE) {
            if (no.tagName === 'H2' || no.tagName === 'H3') break;
            no = no.parentElement;
        }
        setTituloAtivo(no?.tagName === 'H2');
        setSubtituloAtivo(no?.tagName === 'H3');
    };

    const memorizarSelecao = () => {
        const editor = editorRef.current;
        const selecao = window.getSelection();
        if (editor && selecao?.rangeCount && editor.contains(selecao.anchorNode)) {
            selecaoRef.current = selecao.getRangeAt(0).cloneRange();
            atualizarEstadoBloco();
        }
    };

    const format = (command, value) => {
        const editor = editorRef.current;
        editor?.focus();
        const selecao = window.getSelection();
        if (editor && selecaoRef.current) {
            selecao.removeAllRanges();
            selecao.addRange(selecaoRef.current);
        }
        document.execCommand(command, false, value);
        syncValue();
        atualizarEstadoBloco();
    };

    const alternarTitulo = (tipo) => {
        const tag = tipo === 'titulo' ? 'H2' : 'H3';
        const ativo = tipo === 'titulo' ? tituloAtivo : subtituloAtivo;
        format('formatBlock', ativo ? 'p' : tag.toLowerCase());
    };

    const aplicarTamanhoFonte = (evento) => {
        const tamanho = evento.target.value;
        setTamanhoFonte('');
        if (tamanho) format('fontSize', tamanho);
    };

    const aplicarCorTexto = (evento) => {
        const cor = evento.target.value;
        if (!/^#[0-9a-f]{6}$/i.test(cor)) return;
        setCorTexto(cor);
        format('foreColor', cor);
    };

    const uploadImage = async (evento) => {
        const arquivo = evento.target.files?.[0];
        evento.target.value = '';
        if (!arquivo) return;
        const formData = new FormData();
        formData.append('image', arquivo);
        try {
            const resultado = await solicitarApi('/api/content-images', { method: 'POST', body: formData });
            editorRef.current?.focus();
            document.execCommand('insertImage', false, resultado.url);
            syncValue();
        } catch (uploadError) {
            definirErro(uploadError.message);
        }
    };

    return <div className="rich-editor">
        <span className="rich-editor-label">{rotulo}</span>
        <div className="rich-editor-toolbar" role="toolbar" aria-label={`Formatação: ${rotulo}`}>
            <button type="button" aria-label="Negrito" onMouseDown={memorizarSelecao} onClick={() => format('bold')}><strong>B</strong></button>
            <button type="button" aria-label="Itálico" onMouseDown={memorizarSelecao} onClick={() => format('italic')}><em>I</em></button>
            <button type="button" aria-label="Título" aria-pressed={tituloAtivo} onMouseDown={memorizarSelecao} onClick={() => alternarTitulo('titulo')}>Título</button>
            <button type="button" aria-label="Subtítulo" aria-pressed={subtituloAtivo} onMouseDown={memorizarSelecao} onClick={() => alternarTitulo('subtitulo')}>Subtítulo</button>
            <button type="button" aria-label="Citação" onMouseDown={memorizarSelecao} onClick={() => format('formatBlock', 'blockquote')}>Citação</button>
            <label className="rich-editor-size">Tamanho<select aria-label="Tamanho do texto" value={tamanhoFonte} onMouseDown={memorizarSelecao} onChange={aplicarTamanhoFonte}><option value="">Normal</option><option value="2">Pequeno</option><option value="3">Médio</option><option value="4">Grande</option><option value="5">Muito grande</option></select></label>
            <label className="rich-editor-color"><span>Cor do texto</span><input type="color" aria-label="Escolher cor do texto" value={corTexto} onMouseDown={memorizarSelecao} onChange={aplicarCorTexto} /></label>
            <button type="button" aria-label="Lista com marcadores" onMouseDown={memorizarSelecao} onClick={() => format('insertUnorderedList')}>Lista</button>
            <button type="button" aria-label="Lista numerada" onMouseDown={memorizarSelecao} onClick={() => format('insertOrderedList')}>1. 2.</button>
            <button type="button" aria-label="Remover formatação" onMouseDown={memorizarSelecao} onClick={() => format('removeFormat')}>Limpar</button>
            <button type="button" aria-label="Inserir imagem" onMouseDown={memorizarSelecao} onClick={() => fileRef.current?.click()}><span className="material-symbols-outlined" aria-hidden="true">image</span> Imagem</button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadImage} hidden />
        </div>
        <div
            ref={editorRef}
            id={identificador}
            className="rich-editor-content"
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label={rotulo}
            aria-multiline="true"
            data-placeholder={textoOrientativo}
            onInput={syncValue}
            onMouseUp={memorizarSelecao}
            onKeyUp={memorizarSelecao}
        />
        <input type="hidden" name={nome} value={valor} />
        {erro && <small className="form-error" role="alert">{erro}</small>}
    </div>;
}
