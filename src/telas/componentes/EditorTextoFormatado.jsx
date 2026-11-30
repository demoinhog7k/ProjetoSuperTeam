import { useEffect, useRef, useState } from 'react';
import { solicitarApi } from '../../modelos/clienteApi.js';

export function EditorTextoFormatado({ id: identificador, name: nome, label: rotulo, value: valor, onChange: aoAlterar, placeholder: textoOrientativo, tamanhoMaximo = 200000 }) {
    const editorRef = useRef(null);
    const fileRef = useRef(null);
    const [erro, definirErro] = useState('');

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

    const format = (command) => {
        editorRef.current?.focus();
        document.execCommand(command, false);
        syncValue();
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
            <button type="button" aria-label="Negrito" onClick={() => format('bold')}><strong>B</strong></button>
            <button type="button" aria-label="Itálico" onClick={() => format('italic')}><em>I</em></button>
            <button type="button" aria-label="Lista com marcadores" onClick={() => format('insertUnorderedList')}>Lista</button>
            <button type="button" aria-label="Lista numerada" onClick={() => format('insertOrderedList')}>1. 2.</button>
            <button type="button" aria-label="Inserir imagem" onClick={() => fileRef.current?.click()}><span className="material-symbols-outlined">image</span> Imagem</button>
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
        />
        <input type="hidden" name={nome} value={valor} />
        {erro && <small className="form-error" role="alert">{erro}</small>}
    </div>;
}
