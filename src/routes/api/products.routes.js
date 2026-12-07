import { Router } from 'express';
import ProductManager from '../../dao/ProductManager.js';
import { validateObjectId, formatPaginated } from '../../utils.js';

const router = Router();
const manager = new ProductManager();

router.param('pid', validateObjectId);

// GET /api/products?limit=10&page=1&sort=asc|desc&query=categoria|disponible
router.get('/', async (req, res) => {
    try {
        const { limit, page, sort, query } = req.query;
        const result = await manager.getPaginated({ limit, page, sort, query });
        if (result.page > result.totalPages && result.totalPages > 0) {
            return res.status(404).json({ status: 'error', error: 'La página no existe' });
        }
        res.json(formatPaginated(req, result));
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

router.get('/:pid', async (req, res) => {
    const product = await manager.getById(req.params.pid);
    if (!product) return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
    res.json({ status: 'success', payload: product });
});

router.post('/', async (req, res) => {
    try {
        const product = await manager.addProduct(req.body);
        req.app.get('io')?.emit('products', await manager.getAll());
        res.status(201).json({ status: 'success', payload: product });
    } catch (error) {
        res.status(400).json({ status: 'error', error: error.message });
    }
});

router.put('/:pid', async (req, res) => {
    try {
        const updated = await manager.updateProduct(req.params.pid, req.body);
        if (!updated) return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
        req.app.get('io')?.emit('products', await manager.getAll());
        res.json({ status: 'success', payload: updated });
    } catch (error) {
        res.status(400).json({ status: 'error', error: error.message });
    }
});

router.delete('/:pid', async (req, res) => {
    const deleted = await manager.deleteProduct(req.params.pid);
    if (!deleted) return res.status(404).json({ status: 'error', error: 'Producto no encontrado' });
    req.app.get('io')?.emit('products', await manager.getAll());
    res.json({ status: 'success', payload: deleted });
});

export default router;
