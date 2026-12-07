import { Router } from 'express';
import CartManager from '../../dao/CartManager.js';
import { validateObjectId } from '../../utils.js';

const router = Router();
const manager = new CartManager();

router.param('cid', validateObjectId);
router.param('pid', validateObjectId);

const send = (res, result) => {
    if (result.error) return res.status(result.code).json({ status: 'error', error: result.error });
    res.json({ status: 'success', payload: result.cart });
};

router.post('/', async (req, res) => {
    const cart = await manager.createCart();
    res.status(201).json({ status: 'success', payload: cart });
});

// Trae el carrito con los productos completos (populate)
router.get('/:cid', async (req, res) => {
    const cart = await manager.getById(req.params.cid);
    if (!cart) return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
    res.json({ status: 'success', payload: cart });
});

router.post('/:cid/products/:pid', async (req, res) => {
    const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);
    send(res, await manager.addProductToCart(req.params.cid, req.params.pid, quantity));
});

// Elimina un producto del carrito
router.delete('/:cid/products/:pid', async (req, res) => {
    send(res, await manager.removeProduct(req.params.cid, req.params.pid));
});

// Reemplaza todos los productos: body = [{ product, quantity }] o { products: [...] }
router.put('/:cid', async (req, res) => {
    const products = Array.isArray(req.body) ? req.body : req.body?.products;
    send(res, await manager.replaceProducts(req.params.cid, products));
});

// Actualiza solo la cantidad: body = { quantity }
router.put('/:cid/products/:pid', async (req, res) => {
    send(res, await manager.updateQuantity(req.params.cid, req.params.pid, req.body?.quantity));
});

// Vacía el carrito
router.delete('/:cid', async (req, res) => {
    send(res, await manager.clearCart(req.params.cid));
});

export default router;
