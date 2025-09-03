const express = require('express');
const { getCategories, getProductsByCategory } = require('../controllers/categoryController');

const router = express.Router();

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Get all product categories
 *     description: Retrieves a list of unique product categories.
 *     responses:
 *       200:
 *         description: List of categories
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 *                 example: electronics
 */
router.get('/', getCategories);

/**
 * @swagger
 * /api/categories/{category}:
 *   get:
 *     summary: Get products by category
 *     description: Retrieves all products in a specific category.
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *         description: Category name (e.g., electronics, fashion)
 *     responses:
 *       200:
 *         description: List of products in the category
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   price:
 *                     type: integer
 *                   category:
 *                     type: string
 *                   description:
 *                     type: string
 *                   image:
 *                     type: string
 *       404:
 *         description: No products found in this category
 */
router.get('/:category', getProductsByCategory);

module.exports = router;