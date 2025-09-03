const fs = require('fs').promises;
const path = require('path');
const { parse } = require('csv-parse/sync');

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

exports.getCategories = async (req, res) => {
    const products = await readProducts();
    const categories = [...new Set(products.map(product => product.category))];
    res.json(categories);
};

exports.getProductsByCategory = async (req, res) => {
    const category = req.params.category;
    const products = await readProducts();
    const filteredProducts = products.filter(product => product.category === category);
    if (filteredProducts.length === 0) {
        return res.status(404).json({ message: 'No products found in this category' });
    }
    res.json(filteredProducts);
};