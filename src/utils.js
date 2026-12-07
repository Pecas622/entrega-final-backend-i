import mongoose from 'mongoose';

// Valida :pid / :cid antes de llegar a la ruta
export const validateObjectId = (req, res, next, id, name) => {
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ status: 'error', error: `${name} inválido` });
    }
    next();
};

// Arma el link a otra página conservando los demás query params
export const buildPageLink = (req, page) => {
    const params = new URLSearchParams(req.query);
    params.set('page', page);
    return `${req.baseUrl}${req.path === '/' ? '' : req.path}?${params.toString()}`;
};

// Respuesta con el formato pedido en la consigna
export const formatPaginated = (req, result) => ({
    status: 'success',
    payload: result.docs,
    totalPages: result.totalPages,
    prevPage: result.prevPage,
    nextPage: result.nextPage,
    page: result.page,
    hasPrevPage: result.hasPrevPage,
    hasNextPage: result.hasNextPage,
    prevLink: result.hasPrevPage ? buildPageLink(req, result.prevPage) : null,
    nextLink: result.hasNextPage ? buildPageLink(req, result.nextPage) : null
});
