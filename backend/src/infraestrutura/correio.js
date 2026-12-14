import nodemailer from 'nodemailer';

export function emailConfigurado() {
    return Boolean(
        process.env.SMTP_HOST
        && Number.isInteger(Number(process.env.SMTP_PORT))
        && process.env.SMTP_USER
        && process.env.SMTP_PASSWORD
        && (process.env.SMTP_FROM || process.env.SMTP_USER)
    );
}

function escaparHtml(valor) {
    return String(valor)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function converterLinhaParaHtml(linha) {
    const urlPattern = /https?:\/\/[^\s<>"']+/g;
    let resultado = '';
    let cursor = 0;
    for (const correspondencia of linha.matchAll(urlPattern)) {
        const urlComPontuacao = correspondencia[0];
        const pontuacao = urlComPontuacao.match(/[.,!?;:)\]]+$/)?.[0] || '';
        const url = urlComPontuacao.slice(0, urlComPontuacao.length - pontuacao.length);
        resultado += escaparHtml(linha.slice(cursor, correspondencia.index));
        resultado += `<a href="${escaparHtml(url)}" style="color:#08776f;text-decoration:underline">${escaparHtml(url)}</a>${escaparHtml(pontuacao)}`;
        cursor = correspondencia.index + urlComPontuacao.length;
    }
    return resultado + escaparHtml(linha.slice(cursor));
}

export function formatarEmailHtml(texto) {
    const linhas = String(texto || '').replace(/\r\n?/g, '\n').split('\n');
    const corpo = linhas.map((linha) => linha
        ? `<p style="margin:0 0 12px;line-height:1.65;color:#40565a">${converterLinhaParaHtml(linha)}</p>`
        : '<div style="height:5px;line-height:5px">&nbsp;</div>'
    ).join('');
    return `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:24px 12px;background:#f3f6f4;font-family:Arial,Helvetica,sans-serif;color:#29383d"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;border:1px solid #dce4e1;border-radius:8px;background:#ffffff"><tr><td style="padding:22px 26px;background:#173b49;color:#ffffff"><div style="font-size:20px;font-weight:700;letter-spacing:.03em">Super TEAM</div><div style="margin-top:5px;font-size:12px;color:#dceee8">Comunidade de apoio e convivência</div></td></tr><tr><td style="padding:26px">${corpo}<p style="margin:22px 0 0;padding-top:14px;border-top:1px solid #e6ece8;color:#71817f;font-size:12px;line-height:1.5">Equipe Super TEAM</p></td></tr></table></body></html>`;
}

export async function enviarEmail({ to: destinatarioEmail, subject: assunto, text: texto }) {
    if (!emailConfigurado()) {
        throw Object.assign(
            new Error('O envio de e-mail não está configurado. Preencha SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD e SMTP_FROM no backend/.env.'),
            { status: 503 }
        );
    }

    const porta = Number(process.env.SMTP_PORT);
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: porta,
        secure: process.env.SMTP_SECURE === 'true' || porta === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
        }
    });

    await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: destinatarioEmail,
        subject: assunto,
        text: texto,
        html: formatarEmailHtml(texto)
    });
}
