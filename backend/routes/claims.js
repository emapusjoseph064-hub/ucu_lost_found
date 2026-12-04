const express = require("express");
const db = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// =====================================
// 1. SUBMIT A PRIVATE OWNERSHIP CLAIM
// =====================================
router.post("/", authenticateToken, async (req, res) => {
  let connection;

  try {
    const { item_id, evidence } = req.body;

    if (!item_id || !evidence || !evidence.trim()) {
      return res.status(400).json({
        message: "Please provide the item ID and ownership evidence."
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    // Lock the item while checking and creating the claim
    const [items] = await connection.execute(
      `SELECT id, user_id, item_type, status
       FROM items
       WHERE id = ?
       FOR UPDATE`,
      [item_id]
    );

    if (items.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        message: "Item not found."
      });
    }

    const item = items[0];

    // Only found items can be claimed
    if (item.item_type !== "found") {
      await connection.rollback();
      return res.status(400).json({
        message: "You can only claim found items."
      });
    }

    // Prevent claiming your own found report
    if (item.user_id === req.user.id) {
      await connection.rollback();
      return res.status(403).json({
        message: "You cannot claim an item you reported as found."
      });
    }

    // Prevent claims after item has been returned
    if (item.status !== "open") {
      await connection.rollback();
      return res.status(400).json({
        message: "This item has already been returned."
      });
    }

    // Prevent further claims after another claim is approved
    const [approvedClaims] = await connection.execute(
      `SELECT id
       FROM claims
       WHERE item_id = ?
       AND status = 'approved'`,
      [item_id]
    );

    if (approvedClaims.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        message: "An ownership claim has already been approved."
      });
    }

    // Prevent duplicate claims by the same student
    const [existingClaims] = await connection.execute(
      `SELECT id
       FROM claims
       WHERE item_id = ?
       AND claimant_id = ?`,
      [item_id, req.user.id]
    );

    if (existingClaims.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        message: "You have already claimed this item."
      });
    }

    // Save private ownership evidence
    const [result] = await connection.execute(
      `INSERT INTO claims
       (item_id, claimant_id, evidence, status)
       VALUES (?, ?, ?, 'pending')`,
      [item_id, req.user.id, evidence.trim()]
    );

    await connection.commit();

    res.status(201).json({
      message: "Your ownership claim was submitted successfully.",
      claimId: result.insertId,
      status: "pending"
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error("Claim submission error:", error);

    res.status(500).json({
      message: "Unable to submit your claim."
    });

  } finally {
    if (connection) connection.release();
  }
});


// =====================================
// 2. VIEW MY PRIVATE CLAIMS
// =====================================
router.get("/mine", authenticateToken, async (req, res) => {
  try {
    const [claims] = await db.execute(
      `SELECT
         c.id,
         c.item_id,
         c.evidence,
         c.status,
         c.admin_response,
         c.created_at,
         c.reviewed_at,
         i.title AS item_title,
         i.location,
         i.status AS item_status
       FROM claims c
       JOIN items i ON c.item_id = i.id
       WHERE c.claimant_id = ?
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );

    res.json(claims);

  } catch (error) {
    console.error("My claims error:", error);

    res.status(500).json({
      message: "Unable to load your claims."
    });
  }
});

module.exports = router;
