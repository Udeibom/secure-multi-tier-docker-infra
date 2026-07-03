const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Initialize database
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS metrics (
        id SERIAL PRIMARY KEY,
        counter INT NOT NULL
      );
    `);

    const res = await pool.query("SELECT COUNT(*) FROM metrics");

    if (res.rows[0].count === "0") {
      await pool.query("INSERT INTO metrics (counter) VALUES (0)");
    }

    console.log("Database initialized.");
  } catch (err) {
    console.error("Database initialization failed:", err);
  }
};

initDb();

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      status: "healthy",
      database: "connected",
    });
  } catch (err) {
    res.status(503).json({
      status: "unhealthy",
      database: "disconnected",
    });
  }
});

app.get("/api/data", async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE metrics SET counter = counter + 1 RETURNING counter"
    );

    res.json({
      message: "Hello from the isolated Backend API!",
      counter: result.rows[0].counter,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Database transaction failed.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend service running on port ${PORT}`);
});