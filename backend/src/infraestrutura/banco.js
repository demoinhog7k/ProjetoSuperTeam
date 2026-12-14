import mysql from 'mysql2/promise';
import '../configuracao/ambiente.js';

const host = process.env.DB_HOST || '127.0.0.1';
const isLocal = ['127.0.0.1', 'localhost'].includes(host);

export const pool = mysql.createPool({
    host,
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || 'bdasuperteam',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    ...(isLocal ? {} : { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    timezone: '-03:00',
    dateStrings: true,
    namedPlaceholders: false
});

export async function registrarAuditoria(conexao, idAdministrador, acao, entidade, idEntidade, detalhes = null) {
    await conexao.execute(
        `INSERT INTO registro_auditoria
            (id_admin, acao, entidade_afetada, id_entidade_afetada, detalhes)
         VALUES (?, ?, ?, ?, ?)`,
        [idAdministrador, acao, entidade, idEntidade, detalhes === null ? null : JSON.stringify(detalhes)]
    );
}