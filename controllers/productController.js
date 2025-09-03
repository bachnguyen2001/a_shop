const fs = require('fs').promises;
const path = require('path');
const { parse } = require('csv-parse/sync');
const { stringify } = require('csv-stringify/sync');

const PRODUCTS_FILE = path.join(__dirname, '../data/products.csv');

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

async function writeProducts(products) {
    const csv = stringify(products, { header: true });
    await fs.writeFile(PRODUCTS_FILE, csv);
}

exports.getProducts = async (req, res) => {
    const products = await readProducts();
    res.json(products);
};

exports.getProductById = async (req, res) => {
    const id = parseInt(req.params.id);
    const products = await readProducts();
    const product = products.find(p => parseInt(p.id) === id);
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
};

exports.addProduct = async (req, res) => {
    const { name, price, category, description, image } = req.body;
    const products = await readProducts();
    const newProduct = {
        id: products.length + 1,
        name,
        price,
        category,
        description,
        image
    };
    products.push(newProduct);
    await writeProducts(products);
    res.status(201).json(newProduct);
};