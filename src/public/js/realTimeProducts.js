const socket = io();
const list = document.getElementById('product-list');
const form = document.getElementById('product-form');

const render = (products) => {
    list.innerHTML = '';
    products.forEach(p => {
        const li = document.createElement('li');
        li.textContent = `${p.title} - $${p.price} `;
        const btn = document.createElement('button');
        btn.className = 'btn btn-secondary';
        btn.textContent = 'Eliminar';
        btn.dataset.delete = p._id;
        li.appendChild(btn);
        list.appendChild(li);
    });
};

socket.on('products', render);
socket.on('errorMessage', (msg) => alert(msg));

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.price = Number(data.price);
    data.stock = Number(data.stock);
    socket.emit('newProduct', data);
    form.reset();
});

list.addEventListener('click', (e) => {
    const id = e.target.dataset.delete;
    if (id) socket.emit('deleteProduct', id);
});
