const API_BASE_URL = 'http://localhost:8080/api';

export const userApi = {
    getUsers: () => fetch(`${API_BASE_URL}/users`).then(res => res.json()),
    createUser: (user: { name: string, email: string }) =>
        fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        }).then(res => res.json()),
};

export const inventoryApi = {
    getProducts: () => fetch(`${API_BASE_URL}/inventory`).then(res => res.json()),
    addProduct: (product: { name: string, quantity: number }) =>
        fetch(`${API_BASE_URL}/inventory`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        }).then(res => res.json()),
};

export const orderApi = {
    placeOrder: (order: { userId: number, productId: number, quantity: number }) =>
        fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        }).then(res => res.json()),
};
