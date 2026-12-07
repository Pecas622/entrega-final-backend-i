import mongoose from 'mongoose';
import { CartModel } from '../models/cart.model.js';
import { ProductModel } from '../models/product.model.js';

export default class CartManager {
    async createCart() {
        const cart = await CartModel.create({ products: [] });
        return cart.toObject();
    }

    async getById(cid, { populate = true } = {}) {
        const query = CartModel.findById(cid);
        if (populate) query.populate('products.product');
        return query.lean();
    }

    async addProductToCart(cid, pid, quantity = 1) {
        if (!Number.isInteger(quantity) || quantity < 1) return { error: 'quantity debe ser un entero >= 1', code: 400 };
        const cart = await CartModel.findById(cid);
        if (!cart) return { error: 'Carrito no encontrado', code: 404 };
        if (!(await ProductModel.exists({ _id: pid }))) return { error: 'Producto no encontrado', code: 404 };

        const item = cart.products.find(p => p.product.toString() === pid);
        if (item) item.quantity += quantity;
        else cart.products.push({ product: pid, quantity });

        await cart.save();
        return { cart: await this.getById(cid) };
    }

    async removeProduct(cid, pid) {
        const cart = await CartModel.findById(cid);
        if (!cart) return { error: 'Carrito no encontrado', code: 404 };

        const before = cart.products.length;
        cart.products = cart.products.filter(p => p.product.toString() !== pid);
        if (cart.products.length === before) return { error: 'El producto no está en el carrito', code: 404 };

        await cart.save();
        return { cart: await this.getById(cid) };
    }

    async replaceProducts(cid, products) {
        if (!Array.isArray(products)) return { error: 'Se espera un arreglo de productos', code: 400 };

        const items = products.map(p => ({ product: p?.product ?? p?._id, quantity: Number(p?.quantity ?? 1) }));
        if (items.some(i => !mongoose.isValidObjectId(i.product) || !Number.isInteger(i.quantity) || i.quantity < 1)) {
            return { error: 'Cada item debe tener product (id) y quantity (entero >= 1)', code: 400 };
        }

        const ids = [...new Set(items.map(i => String(i.product)))];
        const found = await ProductModel.countDocuments({ _id: { $in: ids } });
        if (found !== ids.length) return { error: 'Uno o más productos no existen', code: 404 };

        const cart = await CartModel.findByIdAndUpdate(cid, { products: items }, { new: true });
        if (!cart) return { error: 'Carrito no encontrado', code: 404 };
        return { cart: await this.getById(cid) };
    }

    async updateQuantity(cid, pid, quantity) {
        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty < 1) return { error: 'quantity debe ser un entero >= 1', code: 400 };

        const cart = await CartModel.findOneAndUpdate(
            { _id: cid, 'products.product': pid },
            { $set: { 'products.$.quantity': qty } },
            { new: true }
        );
        if (!cart) return { error: 'Carrito o producto no encontrado', code: 404 };
        return { cart: await this.getById(cid) };
    }

    async clearCart(cid) {
        const cart = await CartModel.findByIdAndUpdate(cid, { products: [] }, { new: true });
        if (!cart) return { error: 'Carrito no encontrado', code: 404 };
        return { cart: cart.toObject() };
    }
}
