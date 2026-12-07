import { ProductModel } from '../models/product.model.js';

const buildFilter = (query) => {
    if (!query) return {};
    const value = String(query).trim();
    const lower = value.toLowerCase();

    // Disponibilidad: ?query=disponible | true | false
    if (['disponible', 'available', 'true'].includes(lower)) return { status: true, stock: { $gt: 0 } };
    if (['nodisponible', 'unavailable', 'false'].includes(lower)) return { $or: [{ status: false }, { stock: 0 }] };

    // Formato clave:valor -> ?query=category:remeras  o  ?query=status:true
    if (value.includes(':')) {
        const [key, val] = value.split(':');
        if (key === 'status') return { status: val === 'true' };
        if (key === 'category') return { category: new RegExp(`^${escape(val)}$`, 'i') };
    }

    // Por defecto se toma como categoría
    return { category: new RegExp(`^${escape(value)}$`, 'i') };
};

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default class ProductManager {
    async getPaginated({ limit = 10, page = 1, sort, query } = {}) {
        const options = {
            limit: Math.max(parseInt(limit) || 10, 1),
            page: Math.max(parseInt(page) || 1, 1),
            lean: true
        };
        if (sort === 'asc') options.sort = { price: 1 };
        if (sort === 'desc') options.sort = { price: -1 };

        return ProductModel.paginate(buildFilter(query), options);
    }

    async getCategories() {
        return ProductModel.distinct('category');
    }

    async getAll() {
        return ProductModel.find().lean();
    }

    async getById(id) {
        return ProductModel.findById(id).lean();
    }

    async addProduct(product) {
        const created = await ProductModel.create(product);
        return created.toObject();
    }

    async updateProduct(id, updates) {
        delete updates._id;
        return ProductModel.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
    }

    async deleteProduct(id) {
        return ProductModel.findByIdAndDelete(id).lean();
    }
}
