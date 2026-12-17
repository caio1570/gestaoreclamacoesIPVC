export const verificarPermissao = (...tiposPermitidos) => {
    return (req, res, next) => {
        if (!req.utilizador || !tiposPermitidos.includes(req.utilizador.tipo)) {
            return res.status(403).json({
                mensagem: 'Não tem permissões para realizar esta operação.'
            });
        }

        next();
    };
};
