import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

export const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME || 'bdasuperteam',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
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
