import sanitizeHtml from 'sanitize-html';

const CLASSES_TAMANHO_FONTE = {
    2: 'editorial-font-small',
    3: 'editorial-font-medium',
    4: 'editorial-font-large',
    5: 'editorial-font-xlarge'
};
const CLASSES_COR_TEXTO = {
    '#173b49': 'editorial-color-navy',
    '#087f78': 'editorial-color-teal',
    '#276749': 'editorial-color-green',
    '#70489a': 'editorial-color-purple',
    '#9c3d32': 'editorial-color-rust',
    '#29383d': 'editorial-color-ink',
    'rgb(23, 59, 73)': 'editorial-color-navy',
    'rgb(8, 127, 120)': 'editorial-color-teal',
    'rgb(39, 103, 73)': 'editorial-color-green',
    'rgb(112, 72, 154)': 'editorial-color-purple',
    'rgb(156, 61, 50)': 'editorial-color-rust',
    'rgb(41, 56, 61)': 'editorial-color-ink'
};
const CLASSES_TEXTO_FORMATADO = [
    ...Object.values(CLASSES_TAMANHO_FONTE),
    ...new Set(Object.values(CLASSES_COR_TEXTO))
];

function normalizarCorTexto(valor) {
    const cor = String(valor || '').trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(cor)) return cor;
    const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/.exec(cor);
    if (!rgb || rgb.slice(1).some((canal) => Number(canal) > 255)) return null;
    return `#${rgb.slice(1).map((canal) => Number(canal).toString(16).padStart(2, '0')).join('')}`;
}

const OPCOES_TEXTO_FORMATADO = {
    allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li', 'blockquote', 'h2', 'h3', 'span', 'a', 'img'],
    allowedAttributes: {
        span: ['class', 'style'],
        a: ['href', 'target', 'rel'],
        img: ['src', 'alt']
    },
    allowedStyles: {
        span: {
            color: [/^#[0-9a-f]{6}$/i]
        }
    },
    allowedClasses: {
        span: CLASSES_TEXTO_FORMATADO
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
        a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
        span: (_tagName, attribs) => {
            const classes = String(attribs.class || '').split(/\s+/)
                .filter((nome) => CLASSES_TEXTO_FORMATADO.includes(nome));
            const estiloCor = String(attribs.style || '').match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
            const cor = estiloCor && normalizarCorTexto(estiloCor[1]);
            const classeCor = cor && CLASSES_COR_TEXTO[cor];
            if (classeCor && !classes.includes(classeCor)) classes.push(classeCor);
            return { tagName: 'span', attribs: { class: classes.join(' '), ...(cor ? { style: `color: ${cor}` } : {}) } };
        },
        font: (_tagName, attribs) => {
            const cor = normalizarCorTexto(attribs.color);
            return {
                tagName: 'span',
                attribs: {
                    class: [
                        CLASSES_TAMANHO_FONTE[attribs.size],
                        cor && CLASSES_COR_TEXTO[cor]
                    ].filter(Boolean).join(' '),
                    ...(cor ? { style: `color: ${cor}` } : {})
                }
            };
        }
    },
    exclusiveFilter: (frame) => frame.tag === 'img'
        && !/^\/api\/content-images\/conteudo-[a-f0-9]{48}\.(?:jpg|png|webp)$/.test(frame.attribs.src || '')
};

export function sanitizarTextoFormatado(valor) {
    return sanitizeHtml(String(valor || ''), OPCOES_TEXTO_FORMATADO).trim();
}
