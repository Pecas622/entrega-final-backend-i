// Carga productos de ejemplo: npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import { ProductModel } from '../models/product.model.js';

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/ecommerce';

const base = [
    ['Remera básica', 'remeras', 8500], ['Remera oversize', 'remeras', 11200], ['Remera estampada', 'remeras', 9900],
    ['Buzo canguro', 'buzos', 24500], ['Buzo con cierre', 'buzos', 27800], ['Buzo crop', 'buzos', 21000],
    ['Jean recto', 'pantalones', 32000], ['Jogger', 'pantalones', 19500], ['Cargo', 'pantalones', 29900],
    ['Zapatillas urbanas', 'calzado', 65000], ['Botines', 'calzado', 72000], ['Ojotas', 'calzado', 9000],
    ['Gorra', 'accesorios', 7500], ['Medias x3', 'accesorios', 4500], ['Mochila', 'accesorios', 38000],
    ['Campera rompeviento', 'camperas', 45000], ['Campera puffer', 'camperas', 89000], ['Chaleco', 'camperas', 41000],
    ['Short deportivo', 'pantalones', 12500], ['Musculosa', 'remeras', 7000], ['Cinturón', 'accesorios', 11000],
    ['Bermuda', 'pantalones', 16000], ['Pantuflas', 'calzado', 14000], ['Bufanda', 'accesorios', 8000]
];

const products = base.map(([title, category, price], i) => ({
    title,
    description: `${title} de la categoría ${category}.`,
    code: `PRD-${String(i + 1).padStart(3, '0')}`,
    price,
    status: i % 7 !== 6,
    stock: i % 5 === 4 ? 0 : 5 + (i * 3) % 20,
    category,
    thumbnails: []
}));

await mongoose.connect(MONGO_URL);
await ProductModel.deleteMany({});
await ProductModel.insertMany(products);
console.log(`${products.length} productos cargados`);
await mongoose.disconnect();
