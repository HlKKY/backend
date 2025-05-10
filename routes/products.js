const express = require('express');
const router = express.Router();
const db = require('../db');
const upload = require('../upload');

// GET /api/products — list all products
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products — create product with optional image upload
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, price } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name and price are required.' });

    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const [result] = await db.query(
      'INSERT INTO products (name, price, image_url) VALUES (?, ?, ?)',
      [name, parseFloat(price), image_url]
    );
    const [newProduct] = await db.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json(newProduct[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/products/:id — update product (name, price, image)
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price } = req.body;

    const [existing] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Product not found.' });

    const updatedName = name || existing[0].name;
    const updatedPrice = price ? parseFloat(price) : existing[0].price;
    const updatedImage = req.file ? `/uploads/${req.file.filename}` : existing[0].image_url;

    await db.query(
      'UPDATE products SET name = ?, price = ?, image_url = ? WHERE id = ?',
      [updatedName, updatedPrice, updatedImage, id]
    );
    const [updated] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Product not found.' });

    await db.query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
