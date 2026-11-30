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
        text: texto
    });
}
