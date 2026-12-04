const express = require("express");
const db = require("../config/db");

const {
  authenticateToken,
  requireAdmin
} = require("../middleware/auth");

const router = express.Router();

// Protect every route in this file
router.use(authenticateToken, requireAdmin);


// =====================================
// 1. VIEW ALL ITEM REPORTS
// =====================================
router.get("/items", async (req, res) => {
  try {
    const [items] = await db.execute(
      `SELECT
         i.id,
         i.user_id,
         i.item_type,
         i.title,
         i.category,
         i.description,
         i.item_date,
         i.location,
         i.photo_path,
         i.private_details,
         i.status,
         i.created_at,
         u.full_name AS reporter,
         u.email AS reporter_email
       FROM items i
       JOIN users u ON i.user_id = u.id
       ORDER BY i.created_at DESC`
    );

    res.json(items);

  } catch (error) {
    console.error("Admin items error:", error);

    res.status(500).json({
      message: "Unable to load item reports."
    });
  }
});


// =====================================
// 2. VIEW ALL OWNERSHIP CLAIMS
// =====================================
router.get("/claims", async (req, res) => {
  try {
    const [claims] = await db.execute(
      `SELECT
         c.id,
         c.item_id,
         c.claimant_id,
         c.evidence,
         c.status,
         c.admin_response,
         c.created_at,
         c.reviewed_at,
         i.title AS item_title,
         i.location,
         u.full_name AS claimant,
         u.email AS claimant_email
       FROM claims c
       JOIN items i ON c.item_id = i.id
       JOIN users u ON c.claimant_id = u.id
       ORDER BY c.created_at DESC`
    );

    res.json(claims);

  } catch (error) {
    console.error("Admin claims error:", error);

    res.status(500).json({
      message: "Unable to load ownership claims."
    });
  }
});


// =====================================
// 3. APPROVE OR REJECT A CLAIM
// =====================================
router.patch("/claims/:id/review", async (req, res) => {
  let connection;

  try {
    const { status, admin_response } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Choose approved or rejected."
      });
    }

    if (!admin_response || !admin_response.trim()) {
      return res.status(400).json({
        message: "Please provide an administrator response."
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    // Find the claim and its item
    const [claimRows] = await connection.execute(
      `SELECT item_id
       FROM claims
       WHERE id = ?`,
      [req.params.id]
    );

    if (claimRows.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: "Claim not found."
      });
    }

    const itemId = claimRows[0].item_id;

    // Lock the item to prevent simultaneous approvals
    const [items] = await connection.execute(
      `SELECT id, status
       FROM items
       WHERE id = ?
       FOR UPDATE`,
      [itemId]
    );

    if (!items.length || items[0].status !== "open") {
      await connection.rollback();

      return res.status(400).json({
        message: "This item is no longer available."
      });
    }

    // Lock and check the selected claim
    const [claims] = await connection.execute(
      `SELECT id, status
       FROM claims
       WHERE id = ? AND item_id = ?
       FOR UPDATE`,
      [req.params.id, itemId]
    );

    if (!claims.length || claims[0].status !== "pending") {
      await connection.rollback();

      return res.status(400).json({
        message: "This claim has already been reviewed."
      });
    }

    // Prevent approving more than one claim for the item
    if (status === "approved") {
      const [approved] = await connection.execute(
        `SELECT id
         FROM claims
         WHERE item_id = ?
         AND status = 'approved'`,
        [itemId]
      );

      if (approved.length > 0) {
        await connection.rollback();

        return res.status(409).json({
          message: "Another ownership claim has already been approved."
        });
      }
    }

    // Record administrator's decision and reason
    await connection.execute(
      `UPDATE claims
       SET status = ?,
           admin_response = ?,
           reviewed_by = ?,
           reviewed_at = NOW()
       WHERE id = ?`,
      [
        status,
        admin_response.trim(),
        req.user.id,
        req.params.id
      ]
    );

    await connection.commit();

    res.json({
      message: `Claim ${status} successfully.`,
      status
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error("Claim review error:", error);

    res.status(500).json({
      message: "Unable to review claim."
    });

  } finally {
    if (connection) connection.release();
  }
});


// =====================================
// 4. CONFIRM THAT AN ITEM WAS RETURNED
// =====================================
router.patch("/items/:id/return", async (req, res) => {
  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    // Lock the item
    const [items] = await connection.execute(
      `SELECT id, status
       FROM items
       WHERE id = ?
       FOR UPDATE`,
      [req.params.id]
    );

    if (!items.length) {
      await connection.rollback();

      return res.status(404).json({
        message: "Item not found."
      });
    }

    if (items[0].status === "returned") {
      await connection.rollback();

      return res.status(400).json({
        message: "This item has already been returned."
      });
    }

    // A claim must be approved first
    const [approvedClaims] = await connection.execute(
      `SELECT id
       FROM claims
       WHERE item_id = ?
       AND status = 'approved'`,
      [req.params.id]
    );

    if (approvedClaims.length === 0) {
      await connection.rollback();

      return res.status(400).json({
        message: "Approve an ownership claim before confirming return."
      });
    }

    // Mark the item as returned
    await connection.execute(
      `UPDATE items
       SET status = 'returned'
       WHERE id = ?`,
      [req.params.id]
    );

    await connection.commit();

    res.json({
      message: "Item return confirmed successfully.",
      status: "returned"
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error("Return confirmation error:", error);

    res.status(500).json({
      message: "Unable to confirm item return."
    });

  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
