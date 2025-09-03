const fs = require('fs').promises;
const path = require('path');
const { parse } = require('csv-parse/sync');
const { stringify } = require('csv-stringify/sync');

const ORDERS_FILE = path.join(__dirname, '../data/orders.csv');
const PRODUCTS_FILE = path.join(__dirname, '../data/products.csv');

async function readOrders() {
    try {
        const data = await fs.readFile(ORDERS_FILE, 'utf8');
        return parse(data, { 
            columns: true, 
            skip_empty_lines: true,
            cast: (value, context) => {
                if (context.column === 'items') return JSON.parse(value);
                if (context.column === 'total') return parseInt(value);
                if (context.column === 'id') return parseInt(value);
                return value;
            }
        });
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

async function writeOrders(orders) {
    const csv = stringify(orders, { 
        header: true,
        columns: ['id', 'name', 'address', 'phone', 'items', 'total', 'createdAt'],
        cast: { object: (value) => JSON.stringify(value) }
    });
    await fs.writeFile(ORDERS_FILE, csv);
}

async function readProducts() {
    try {
        const data = await fs.readFile(PRODUCTS_FILE, 'utf8');
        return parse(data, { 
            columns: true, 
            skip_empty_lines: true,
            cast: (value, context) => {
                if (context.column === 'price' || context.column === 'id') return parseInt(value);
                return value;
            }
        });
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
}

exports.createOrder = async (req, res) => {
    const { name, address, phone, items, total } = req.body;
    if (!name || !address || !phone || !items || !total) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    const orders = await readOrders();
    const newOrder = { id: orders.length + 1, name, address, phone, items, total, createdAt: new Date().toISOString() };
    orders.push(newOrder);
    await writeOrders(orders);
    res.status(201).json(newOrder);
};

exports.createDirectOrder = async (req, res) => {
    const { name, address, phone, items, total } = req.body;
    if (!name || !address || !phone || !items || !total) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'Items must be a non-empty array' });
    }
    for (const item of items) {
        if (!item.name || !item.price || !item.quantity) {
            return res.status(400).json({ message: 'Each item must have name, price, and quantity' });
        }
    }
    const orders = await readOrders();
    const newOrder = { id: orders.length + 1, name, address, phone, items, total, createdAt: new Date().toISOString() };
    orders.push(newOrder);
    await writeOrders(orders);
    res.status(201).json(newOrder);
};

exports.createGuestOrder = async (req, res) => {
    const { name, address, phone, items } = req.body;
    if (!name || !address || !phone || !items) {
        return res.status(400).json({ message: 'Missing required fields: name, address, phone, and items are required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'Items must be a non-empty array' });
    }
    for (const item of items) {
        if (!item.product_name || !Number.isInteger(item.quantity) || item.quantity < 1) {
            return res.status(400).json({ message: 'Each item must have product_name and a positive integer quantity' });
        }
    }

    const products = await readProducts();
    const orderItems = [];
    let total = 0;
    for (const item of items) {
        const product = products.find(p => p.name === item.product_name);
        if (!product) {
            return res.status(404).json({ message: `Product not found: ${item.product_name}` });
        }
        const itemPrice = product.price * item.quantity;
        orderItems.push({
            name: item.product_name,
            price: product.price,
            quantity: item.quantity,
            item_total: itemPrice
        });
        total += itemPrice;
    }

    const orders = await readOrders();
    const newOrder = { id: orders.length + 1, name, address, phone, items: orderItems, total, createdAt: new Date().toISOString() };
    orders.push(newOrder);
    await writeOrders(orders);

    res.status(201).json({
        status: 'success',
        name,
        address,
        phone,
        items: orderItems,
        total
    });
};

exports.getOrders = async (req, res) => {
    const orders = await readOrders();
    res.json(orders);
};