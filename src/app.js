import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { engine } from 'express-handlebars';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDB } from './config/db.js';
import productsRouter from './routes/api/products.routes.js';
import cartsRouter from './routes/api/carts.routes.js';
import viewsRouter from './routes/views.routes.js';
import ProductManager from './dao/ProductManager.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 8080;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/ecommerce';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);
app.set('io', io);

app.engine('handlebars', engine({
    helpers: {
        eq: (a, b) => a === b,
        money: (n) => `$${Number(n).toLocaleString('es-AR')}`
    }
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

// Express 5 pasa acá los errores de las rutas async
app.use((err, req, res, next) => {
    console.error(err);
    const invalid = err.name === 'ValidationError' || err.name === 'CastError' || err.code === 11000;
    const status = err.status ?? (invalid ? 400 : 500);
    if (req.originalUrl.startsWith('/api')) return res.status(status).json({ status: 'error', error: err.message });
    res.status(status).render('error', { title: 'Error', message: 'Ocurrió un error' });
});

// Websockets: alta y baja de productos en /realtimeproducts
const productManager = new ProductManager();
io.on('connection', (socket) => {
    socket.on('newProduct', async (data) => {
        try {
            await productManager.addProduct(data);
            io.emit('products', await productManager.getAll());
        } catch (error) {
            socket.emit('errorMessage', error.message);
        }
    });

    socket.on('deleteProduct', async (id) => {
        try {
            await productManager.deleteProduct(id);
            io.emit('products', await productManager.getAll());
        } catch (error) {
            socket.emit('errorMessage', error.message);
        }
    });
});

export const start = async (url = MONGO_URL, port = PORT) => {
    await connectDB(url);
    return new Promise(resolve => httpServer.listen(port, () => {
        console.log(`Servidor corriendo en http://localhost:${port}`);
        resolve(httpServer);
    }));
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    start().catch(err => {
        console.error('No se pudo iniciar el servidor:', err.message);
        process.exit(1);
    });
}

export default app;
