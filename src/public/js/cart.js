// El carrito se crea la primera vez y su id queda guardado en el navegador
const CART_KEY = 'cartId';

const toast = (msg) => {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2000);
};

const getCartId = async () => {
    let cid = localStorage.getItem(CART_KEY);
    if (cid) {
        const res = await fetch(`/api/carts/${cid}`);
        if (res.ok) return cid;
    }
    const res = await fetch('/api/carts', { method: 'POST' });
    const data = await res.json();
    cid = data.payload._id;
    localStorage.setItem(CART_KEY, cid);
    return cid;
};

const updateCount = async () => {
    const cid = localStorage.getItem(CART_KEY);
    if (!cid) return;
    const res = await fetch(`/api/carts/${cid}`);
    if (!res.ok) return;
    const { payload } = await res.json();
    const count = payload.products.reduce((acc, p) => acc + p.quantity, 0);
    document.getElementById('cart-count').textContent = count ? `(${count})` : '';
};

document.getElementById('cart-link').addEventListener('click', async (e) => {
    e.preventDefault();
    location.href = `/carts/${await getCartId()}`;
});

document.addEventListener('click', async (e) => {
    const add = e.target.closest('[data-add]');
    const remove = e.target.closest('[data-remove]');
    const clear = e.target.closest('[data-clear]');

    if (add) {
        const cid = await getCartId();
        const res = await fetch(`/api/carts/${cid}/products/${add.dataset.add}`, { method: 'POST' });
        toast(res.ok ? 'Producto agregado al carrito' : 'No se pudo agregar');
        updateCount();
    }
    if (remove) {
        await fetch(`/api/carts/${remove.dataset.cart}/products/${remove.dataset.remove}`, { method: 'DELETE' });
        location.reload();
    }
    if (clear) {
        await fetch(`/api/carts/${clear.dataset.clear}`, { method: 'DELETE' });
        location.reload();
    }
});

updateCount();
