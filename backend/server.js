const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const authRoutes = require("./routes/auth");
const itemRoutes = require("./routes/items");
const claimRoutes = require("./routes/claims");
const adminRoutes = require("./routes/admin");

const app = express();

// Allow requests from the React Vite frontend
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

// Backend health check
app.get("/", (req, res) => {
  res.json({
    message: "UCU_lost_Found backend is running successfully."
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/admin", adminRoutes);

// Handle unknown API routes
app.use((req, res) => {
  res.status(404).json({
    message: "Requested route was not found."
  });
});

// Handle errors thrown in routes
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Something went wrong on the server."
  });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await db.query("SELECT 1");

    app.listen(PORT, () => {
      console.log("----------------------------------");
      console.log("UCU_lost_Found Backend Started");
      console.log(`Server: http://localhost:${PORT}`);
      console.log("Database connection successful");
      console.log("----------------------------------");
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

startServer();