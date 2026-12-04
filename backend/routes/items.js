const express = require("express");
const db = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// ========================================
// 1. VIEW AND SEARCH LOST AND FOUND ITEMS
// ========================================
router.get("/", async (req, res) => {
  try {
    const { keyword, category, location, item_type, date } = req.query;

    let sql = `
      SELECT
        i.id,
        i.user_id,
        i.item_type,
        i.title,
        i.category,
        i.description,
        i.item_date,
        i.location,
        i.photo_path,
        i.status,
        i.created_at,
        u.full_name AS reporter
      FROM items i
      JOIN users u ON i.user_id = u.id
      WHERE 1 = 1
    `;

    const values = [];

    if (keyword) {
      sql += " AND (i.title LIKE ? OR i.description LIKE ?)";
      values.push(`%${keyword}%`, `%${keyword}%`);
    }

    if (category) {
      sql += " AND i.category = ?";
      values.push(category);
    }

    if (location) {
      sql += " AND i.location LIKE ?";
      values.push(`%${location}%`);
    }

    if (item_type) {
      sql += " AND i.item_type = ?";
      values.push(item_type);
    }

    if (date) {
      sql += " AND i.item_date = ?";
      values.push(date);
    }

    sql += " ORDER BY i.created_at DESC";

    const [items] = await db.execute(sql, values);

    res.json(items);
  } catch (error) {
    console.error("Browse items error:", error);

    res.status(500).json({
      message: "Unable to load item reports.",
    });
  }
});

// ========================================
// 2. REPORT A LOST OR FOUND ITEM
// ========================================
router.post("/", authenticateToken, async (req, res) => {
  try {
    const {
      item_type,
      title,
      category,
      description,
      item_date,
      location,
      photo_path,
      private_details,
    } = req.body;

    if (!["lost", "found"].includes(item_type)) {
      return res.status(400).json({
        message: "Choose either lost or found.",
      });
    }

    if (
      !title?.trim() ||
      !category?.trim() ||
      !description?.trim() ||
      !item_date ||
      !location?.trim()
    ) {
      return res.status(400).json({
        message: "Please complete all required fields.",
      });
    }

    const [result] = await db.execute(
      `INSERT INTO items (
        user_id,
        item_type,
        title,
        category,
        description,
        item_date,
        location,
        photo_path,
        private_details,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')`,
      [
        req.user.id,
        item_type,
        title.trim(),
        category.trim(),
        description.trim(),
        item_date,
        location.trim(),
        photo_path || null,
        item_type === "found" ? private_details || null : null,
      ]
    );

    res.status(201).json({
      message: "Item report submitted successfully.",
      itemId: result.insertId,
    });
  } catch (error) {
    console.error("Create item error:", error);

    res.status(500).json({
      message: "Unable to submit item report.",
    });
  }
});

// ========================================
// 3. VIEW MY OWN ITEM REPORTS
// ========================================
router.get("/mine", authenticateToken, async (req, res) => {
  try {
    const [items] = await db.execute(
      `SELECT
        id,
        item_type,
        title,
        category,
        description,
        item_date,
        location,
        photo_path,
        status,
        created_at
       FROM items
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json(items);
  } catch (error) {
    console.error("My items error:", error);

    res.status(500).json({
      message: "Unable to load your reports.",
    });
  }
});

// ========================================
// 4. VIEW ONE PUBLIC ITEM
// ========================================
router.get("/:id", async (req, res) => {
  try {
    const [items] = await db.execute(
      `SELECT
        id,
        item_type,
        title,
        category,
        description,
        item_date,
        location,
        photo_path,
        status,
        created_at
       FROM items
       WHERE id = ?`,
      [req.params.id]
    );

    if (items.length === 0) {
      return res.status(404).json({
        message: "Item not found.",
      });
    }

    res.json(items[0]);
  } catch (error) {
    console.error("Single item error:", error);

    res.status(500).json({
      message: "Unable to load item.",
    });
  }
});

// ========================================
// 5. UPDATE MY OWN ITEM REPORT
// ========================================
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { title, category, description, item_date, location } = req.body;

    if (
      !title?.trim() ||
      !category?.trim() ||
      !description?.trim() ||
      !item_date ||
      !location?.trim()
    ) {
      return res.status(400).json({
        message: "Complete all required fields.",
      });
    }

    const [result] = await db.execute(
      `UPDATE items
       SET title = ?,
           category = ?,
           description = ?,
           item_date = ?,
           location = ?
       WHERE id = ?
       AND user_id = ?
       AND status = 'open'`,
      [
        title.trim(),
        category.trim(),
        description.trim(),
        item_date,
        location.trim(),
        req.params.id,
        req.user.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Report not found or cannot be edited.",
      });
    }

    res.json({
      message: "Item report updated successfully.",
    });
  } catch (error) {
    console.error("Update item error:", error);

    res.status(500).json({
      message: "Unable to update report.",
    });
  }
});

// ========================================
// 6. DELETE MY OWN ITEM REPORT
// ========================================
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const [result] = await db.execute(
      `DELETE FROM items
       WHERE id = ?
       AND user_id = ?
       AND status = 'open'
       AND NOT EXISTS (
         SELECT 1
         FROM claims
         WHERE claims.item_id = items.id
       )`,
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({
        message:
          "Report cannot be deleted. It may have claims or may already be returned.",
      });
    }

    res.json({
      message: "Item report deleted successfully.",
    });
  } catch (error) {
    console.error("Delete item error:", error);

    res.status(500).json({
      message: "Unable to delete report.",
    });
  }
});

module.exports = router;