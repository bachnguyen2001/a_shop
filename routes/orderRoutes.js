const express = require('express');
const { createOrder, createDirectOrder, createGuestOrder, getOrders } = require('../controllers/orderController');

const router = express.Router();

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create a new order
 *     description: Creates a new order with customer details and cart items, including quantity.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               address:
 *                 type: string
 *                 example: 123 Main St
 *               phone:
 *                 type: string
 *                 example: 0123456789
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     price:
 *                       type: integer
 *                     quantity:
 *                       type: integer
 *                 example:
 *                   - name: Sản phẩm 1
 *                     price: 100000
 *                     quantity: 2
 *               total:
 *                 type: integer
 *                 example: 200000
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 address:
 *                   type: string
 *                 phone:
 *                   type: string
 *                 items:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       price:
 *                         type: integer
 *                       quantity:
 *                         type: integer
 *                 total:
 *                   type: integer
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Missing required fields
 */
router.post('/', createOrder);

/**
 * @swagger
 * /api/orders/direct:
 *   post:
 *     summary: Create a new order directly without login
 *     description: Creates a new order with customer details and items, including quantity, without requiring user authentication.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               address:
 *                 type: string
 *                 example: 123 Main St
 *               phone:
 *                 type: string
 *                 example: 0123456789
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     price:
 *                       type: integer
 *                     quantity:
 *                       type: integer
 *                 example:
 *                   - name: Sản phẩm 1
 *                     price: 100000
 *                     quantity: 2
 *               total:
 *                 type: integer
 *                 example: 200000
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 address:
 *                   type: string
 *                 phone:
 *                   type: string
 *                 items:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       price:
 *                         type: integer
 *                       quantity:
 *                         type: integer
 *                 total:
 *                   type: integer
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Missing required fields or invalid items
 */
router.post('/direct', createDirectOrder);

/**
 * @swagger
 * /api/orders/guest:
 *   post:
 *     summary: Create a new order for guest users
 *     description: Creates a new order for guest users with customer details and a list of product names with quantities. Prices are fetched from the product database, and item totals are calculated automatically.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               address:
 *                 type: string
 *                 example: 123 Main St
 *               phone:
 *                 type: string
 *                 example: 0123456789
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     product_name:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *                 example:
 *                   - product_name: Sản phẩm 1
 *                     quantity: 2
 *                   - product_name: Sản phẩm 2
 *                     quantity: 1
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 name:
 *                   type: string
 *                 address:
 *                   type: string
 *                 phone:
 *                   type: string
 *                 items:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       price:
 *                         type: integer
 *                       quantity:
 *                         type: integer
 *                       item_total:
 *                         type: integer
 *                 total:
 *                   type: integer
 *       400:
 *         description: Missing required fields or invalid items
 *       404:
 *         description: Product not found
 */
router.post('/guest', createGuestOrder);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders
 *     description: Retrieves a list of all orders.
 *     responses:
 *       200:
 *         description: List of orders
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
 *                   address:
 *                     type: string
 *                   phone:
 *                     type: string
 *                   items:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                         price:
 *                           type: integer
 *                         quantity:
 *                           type: integer
 *                   total:
 *                     type: integer
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 */
router.get('/', getOrders);

module.exports = router;