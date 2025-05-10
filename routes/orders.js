const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/orders — fetch only active (non-Ready) orders
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM orders WHERE status != 'Ready' ORDER BY created_at ASC"
    );
    // Parse items JSON string back to array for each order
    const orders = rows.map((order) => ({
      ...order,
      items: JSON.parse(order.items),
    }));
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders — create a new order
router.post('/', async (req, res) => {
  try {
    const { table_number, items, total_price } = req.body;
    if (!table_number || !items || !total_price) {
      return res.status(400).json({ error: 'table_number, items, and total_price are required.' });
    }

    const itemsJson = JSON.stringify(items);
    const [result] = await db.query(
      "INSERT INTO orders (table_number, items, total_price, status) VALUES (?, ?, ?, 'Pending')",
      [table_number, itemsJson, parseFloat(total_price)]
    );

    const [newOrder] = await db.query('SELECT * FROM orders WHERE id = ?', [result.insertId]);
    res.status(201).json({
      ...newOrder[0],
      items: JSON.parse(newOrder[0].items),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/orders/:id — mark order as Ready
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (!existing.length) return res.status(404).json({ error: 'Order not found.' });

    await db.query("UPDATE orders SET status = 'Ready' WHERE id = ?", [id]);
    const [updated] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    res.json({
      ...updated[0],
      items: JSON.parse(updated[0].items),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
