const express = require("express");
const cors = require("cors");
const fs = require("fs");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// Load schema
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    ingredients TEXT,
    instructions TEXT,
    calories REAL,
    protein REAL,
    fat REAL,
    carbs REAL,
    rating REAL
  )`);
});

// Load data if empty
db.get("SELECT COUNT(*) AS count FROM recipes", (err, row) => {
  if (row.count === 0) {
    

let data = JSON.parse(fs.readFileSync("US_recipes.json", "utf8"));

// Handle different formats of JSON (array or { recipes: [...] })
let recipes = Array.isArray(data) ? data : data.recipes;

if (!Array.isArray(recipes)) {
  console.error("❌ recipes.json is not an array or {recipes: [...]}. Check your file format.");
  recipes = [];
}

console.log("Loaded recipes:", recipes.length);


    const stmt = db.prepare(
      "INSERT INTO recipes (name, ingredients, instructions, calories, protein, fat, carbs, rating) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    recipes.forEach(r =>
      stmt.run(
        r.name,
        JSON.stringify(r.ingredients),
        r.instructions,
        r.calories,
        r.protein,
        r.fat,
        r.carbs,
        r.rating
      )
    );
    stmt.finalize();
    console.log("Loaded recipes into DB ✅");
  }
});

// Pagination endpoint
app.get("/api/recipes", (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  db.all(
    "SELECT * FROM recipes LIMIT ? OFFSET ?",
    [limit, offset],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Search endpoint
app.get("/api/recipes/search", (req, res) => {
  const { name, minCalories, maxCalories, minProtein, maxProtein } = req.query;

  let conditions = [];
  let params = [];

  if (name) {
    conditions.push("name LIKE ?");
    params.push(`%${name}%`);
  }
  if (minCalories) {
    conditions.push("calories >= ?");
    params.push(minCalories);
  }
  if (maxCalories) {
    conditions.push("calories <= ?");
    params.push(maxCalories);
  }
  if (minProtein) {
    conditions.push("protein >= ?");
    params.push(minProtein);
  }
  if (maxProtein) {
    conditions.push("protein <= ?");
    params.push(maxProtein);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const query = `SELECT * FROM recipes ${whereClause}`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
