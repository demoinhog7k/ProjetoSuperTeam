import multer from 'multer';

export function tratamentoErrosApi(erro, req, res, _next) {
    if (res.headersSent) return;
    if (erro instanceof multer.MulterError) {
        const situacao = erro.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
        const maxFileSize = req.path === '/api/content-images' ? '5 MB'
            : req.path === '/api/profile/photo' ? '1 MB' : '10 MB';
        res.status(situacao).json({
            error: erro.code === 'LIMIT_FILE_SIZE'
                ? `O arquivo deve ter até ${maxFileSize}.`
                : 'Não foi possível receber o arquivo enviado.'
        });
        return;
    }
    const situacao = Number.isInteger(erro.status) ? erro.status : erro.code === 'ER_DUP_ENTRY' ? 409 : 500;
    if (situacao >= 500) console.error('Erro na API:', erro);
    const detalhes = erro.detalhes && typeof erro.detalhes === 'object' ? erro.detalhes : {};
    res.status(situacao).json({
        error: situacao >= 500
            ? 'O servidor não conseguiu concluir a operação.'
            : erro.message,
        ...detalhes
    });
}
