import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const RAIZ_ARMAZENAMENTO = path.resolve(process.env.UPLOAD_DIR || 'C:\\xampp\\private\\superteam\\laudos');
const PADRAO_CHAVE_ARMAZENAMENTO = /^(?:[a-f0-9]{48}|perfil-[a-f0-9]{48}|conteudo-[a-f0-9]{48})\.(pdf|jpg|png|webp)$/;

export function chaveArmazenamentoPorMime(tipoMime) {
    const extensao = {
        'application/pdf': 'pdf',
        'image/jpeg': 'jpg',
        'image/png': 'png'
    }[tipoMime];
    if (!extensao) {
        throw Object.assign(new Error('Formato de arquivo não aceito. Envie PDF, JPG ou PNG.'), { status: 422 });
    }
    return `${hexadecimalAleatorio()}.${extensao}`;
}

export function chaveArmazenamentoFotoPerfilPorMime(tipoMime) {
    const extensao = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
    }[tipoMime];
    if (!extensao) {
        throw Object.assign(new Error('Formato de foto não aceito. Envie JPG, PNG ou WEBP.'), { status: 422 });
    }
    return `perfil-${crypto.randomBytes(24).toString('hex')}.${extensao}`;
}

export function chaveArmazenamentoImagemConteudoPorMime(tipoMime) {
    const extensao = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
    }[tipoMime];
    if (!extensao) {
        throw Object.assign(new Error('Formato de imagem não aceito. Envie JPG, PNG ou WEBP.'), { status: 422 });
    }
    return `conteudo-${crypto.randomBytes(24).toString('hex')}.${extensao}`;
}

function hexadecimalAleatorio() {
    return crypto.randomBytes(24).toString('hex');
}

export async function garantirPastaArmazenamento() {
    await fs.mkdir(RAIZ_ARMAZENAMENTO, { recursive: true, mode: 0o700 });
}

export async function armazenarArquivo(chave, conteudoBinario) {
    if (!PADRAO_CHAVE_ARMAZENAMENTO.test(chave)) throw new Error('Chave de armazenamento inválida.');
    await garantirPastaArmazenamento();
    const alvo = path.join(RAIZ_ARMAZENAMENTO, chave);
    await fs.writeFile(alvo, conteudoBinario, { flag: 'wx', mode: 0o600 });
    return alvo;
}

export async function abrirArquivo(chave) {
    if (!PADRAO_CHAVE_ARMAZENAMENTO.test(chave)) throw new Error('Chave de armazenamento inválida.');
    const alvo = path.join(RAIZ_ARMAZENAMENTO, chave);
    const caminhoResolvido = path.resolve(alvo);
    if (path.dirname(caminhoResolvido) !== RAIZ_ARMAZENAMENTO) throw new Error('O caminho do arquivo está fora da pasta privada.');
    return fs.readFile(caminhoResolvido);
}

export async function excluirArquivo(chave) {
    if (!PADRAO_CHAVE_ARMAZENAMENTO.test(chave)) throw new Error('Chave de armazenamento inválida.');
    const alvo = path.resolve(RAIZ_ARMAZENAMENTO, chave);
    if (path.dirname(alvo) !== RAIZ_ARMAZENAMENTO) throw new Error('O caminho do arquivo está fora da pasta privada.');
    try {
        await fs.unlink(alvo);
    } catch (erro) {
        if (erro.code !== 'ENOENT') throw erro;
    }
}

export function validarConteudoArquivo(conteudoBinario, tipoMimeDeclarado) {
    const assinaturas = {
        'application/pdf': conteudoBinario.subarray(0, 5).equals(Buffer.from('%PDF-')),
        'image/png': conteudoBinario.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
        'image/jpeg': conteudoBinario.length > 3 && conteudoBinario[0] === 0xff && conteudoBinario[1] === 0xd8 && conteudoBinario[2] === 0xff
    };
    if (!assinaturas[tipoMimeDeclarado]) {
        throw Object.assign(new Error('O conteúdo do arquivo não corresponde a PDF, JPG ou PNG válido.'), { status: 422 });
    }
}

export function validarFotoPerfil(conteudoBinario, tipoMimeDeclarado) {
    validarImagem(conteudoBinario, tipoMimeDeclarado);
}

export function validarImagemConteudo(conteudoBinario, tipoMimeDeclarado) {
    validarImagem(conteudoBinario, tipoMimeDeclarado);
}

function validarImagem(conteudoBinario, tipoMimeDeclarado) {
    const valid = tipoMimeDeclarado === 'image/jpeg'
        ? conteudoBinario.length > 3 && conteudoBinario[0] === 0xff && conteudoBinario[1] === 0xd8 && conteudoBinario[2] === 0xff
        : tipoMimeDeclarado === 'image/png'
            ? conteudoBinario.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
            : tipoMimeDeclarado === 'image/webp'
                ? conteudoBinario.subarray(0, 4).toString() === 'RIFF' && conteudoBinario.subarray(8, 12).toString() === 'WEBP'
                : false;
    if (!valid) {
        throw Object.assign(new Error('O conteúdo do arquivo não corresponde a uma imagem JPG, PNG ou WEBP válida.'), { status: 422 });
    }
}
