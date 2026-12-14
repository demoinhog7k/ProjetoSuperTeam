import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
    DeleteObjectCommand,
    GetObjectCommand,
    PutObjectCommand,
    S3Client
} from '@aws-sdk/client-s3';
import '../configuracao/ambiente.js';
import '../configuracao/ambiente.js';

const RAIZ_ARMAZENAMENTO = path.resolve(process.env.UPLOAD_DIR || 'C:\\xampp\\private\\superteam\\laudos');
const PADRAO_CHAVE_ARMAZENAMENTO = /^(?:[a-f0-9]{48}|perfil-[a-f0-9]{48}|conteudo-[a-f0-9]{48})\.(pdf|jpg|png|webp)$/;

const B2_BUCKET = (process.env.B2_BUCKET || '').trim();
const B2_REGION = (process.env.B2_REGION || 'us-east-005').trim();
const B2_ENDPOINT = (process.env.B2_ENDPOINT || '').trim();
const USAR_NUVEM_B2 = Boolean(B2_BUCKET);

const clienteS3 = USAR_NUVEM_B2
    ? new S3Client({
        endpoint: B2_ENDPOINT.startsWith('http') ? B2_ENDPOINT : `https://${B2_ENDPOINT}`,
        region: B2_REGION,
        credentials: {
            accessKeyId: (process.env.B2_KEY_ID || '').trim(),
            secretAccessKey: (process.env.B2_APPLICATION_KEY || '').trim()
        },
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED'
    })
    : null;

function tipoMimePorChave(chave) {
    const extensao = path.extname(chave).toLowerCase();
    return {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp'
    }[extensao] || 'application/octet-stream';
}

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
    if (USAR_NUVEM_B2) {
        if (!B2_ENDPOINT || !process.env.B2_KEY_ID || !process.env.B2_APPLICATION_KEY) {
            throw new Error('Credenciais do Backblaze B2 incompletas no arquivo .env.');
        }
        return;
    }
    await fs.mkdir(RAIZ_ARMAZENAMENTO, { recursive: true, mode: 0o700 });
}

export async function armazenarArquivo(chave, conteudoBinario) {
    if (!PADRAO_CHAVE_ARMAZENAMENTO.test(chave)) throw new Error('Chave de armazenamento inválida.');
    await garantirPastaArmazenamento();

    if (USAR_NUVEM_B2) {
        await clienteS3.send(new PutObjectCommand({
            Bucket: B2_BUCKET,
            Key: chave,
            Body: conteudoBinario,
            ContentType: tipoMimePorChave(chave)
        }));
        return `b2://${B2_BUCKET}/${chave}`;
    }

    const alvo = path.join(RAIZ_ARMAZENAMENTO, chave);
    await fs.writeFile(alvo, conteudoBinario, { flag: 'wx', mode: 0o600 });
    return alvo;
}

export async function abrirArquivo(chave) {
    if (!PADRAO_CHAVE_ARMAZENAMENTO.test(chave)) throw new Error('Chave de armazenamento inválida.');

    if (USAR_NUVEM_B2) {
        try {
            const resposta = await clienteS3.send(new GetObjectCommand({
                Bucket: B2_BUCKET,
                Key: chave
            }));
            const bytes = await resposta.Body.transformToByteArray();
            return Buffer.from(bytes);
        } catch (erro) {
            if (erro?.name === 'NoSuchKey' || erro?.$metadata?.httpStatusCode === 404) {
                throw Object.assign(new Error('Arquivo não encontrado no armazenamento.'), { code: 'ENOENT', status: 404 });
            }
            throw erro;
        }
    }

    const alvo = path.join(RAIZ_ARMAZENAMENTO, chave);
    const caminhoResolvido = path.resolve(alvo);
    if (path.dirname(caminhoResolvido) !== RAIZ_ARMAZENAMENTO) throw new Error('O caminho do arquivo está fora da pasta privada.');
    return fs.readFile(caminhoResolvido);
}

export async function excluirArquivo(chave) {
    if (!PADRAO_CHAVE_ARMAZENAMENTO.test(chave)) throw new Error('Chave de armazenamento inválida.');

    if (USAR_NUVEM_B2) {
        await clienteS3.send(new DeleteObjectCommand({
            Bucket: B2_BUCKET,
            Key: chave
        }));
        return;
    }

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
