import { Router } from 'express';
import mongoose from 'mongoose';
import ProductManager from '../dao/ProductManager.js';
import CartManager from '../dao/CartManager.js';
import { buildPageLink } from '../utils.js';

const router = Router();
const products = new ProductManager();
const carts = new CartManager();

router.get('/', (req, res) => res.redirect('/products'));

router.get('/products', async (req, res) => {
    const { limit, page, sort, query } = req.query;
    const result = await products.getPaginated({ limit, page, sort, query });
    res.render('products/index', {
        title: 'Productos',
        products: result.docs,
        page: result.page,
        totalPages: result.totalPages,
        hasPrevPage: result.hasPrevPage,
        hasNextPage: result.hasNextPage,
        prevLink: result.hasPrevPage ? buildPageLink(req, result.prevPage) : null,
        nextLink: result.hasNextPage ? buildPageLink(req, result.nextPage) : null,
        categories: await products.getCategories(),
        filters: { limit: limit || '', sort: sort || '', query: query || '' }
    });
});

router.get('/products/:pid', async (req, res) => {
    const product = mongoose.isValidObjectId(req.params.pid) ? await products.getById(req.params.pid) : null;
    if (!product) return res.status(404).render('error', { title: 'No encontrado', message: 'Producto no encontrado' });
    res.render('products/show', { title: product.title, product });
});

router.get('/carts/:cid', async (req, res) => {
    const cart = mongoose.isValidObjectId(req.params.cid) ? await carts.getById(req.params.cid) : null;
    if (!cart) return res.status(404).render('error', { title: 'No encontrado', message: 'Carrito no encontrado' });

    const items = cart.products
        .filter(i => i.product) // por si se borró un producto que estaba en el carrito
        .map(i => ({ ...i, subtotal: i.product.price * i.quantity }));
    const total = items.reduce((acc, i) => acc + i.subtotal, 0);

    res.render('carts/show', { title: 'Mi carrito', cartId: cart._id, items, total });
});

router.get('/realtimeproducts', async (req, res) => {
    res.render('realTimeProducts', { title: 'Productos en tiempo real', products: await products.getAll() });
});

export default router;
