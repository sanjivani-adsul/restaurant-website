const express = require("express");
const mysql = require("mysql");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors()); // allow requests from any origin
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ----------------------
// MySQL Connection
// ----------------------
const db = mysql.createConnection({
  host: "localhost",
  user: "root",       // default XAMPP user
  password: "",       // leave empty if no password
  database: "Hotel"   // your database name
});

db.connect(err => {
  if (err) {
    console.error("❌ MySQL connection error:", err);
    return;
  }
  console.log("✅ MySQL Connected...");
});

// ----------------------
// Test GET Route
// ----------------------
app.get("/", (req, res) => {
  res.send("🚀 Server is running! Use POST /book or /order to test.");
});

// ----------------------
// Booking Routes
// ----------------------
app.post("/book", (req, res) => {
  const { name, email, phone, date, time, guests, table_choice } = req.body;

  if (!name || !email || !phone || !date || !time || !guests || !table_choice) {
    return res.status(400).send("⚠️ All booking fields are required!");
  }

  // Check if table is already booked at same date & time
  const checkQuery = "SELECT * FROM booking WHERE table_choice=? AND date=? AND time=?";
  db.query(checkQuery, [table_choice, date, time], (err, results) => {
    if (err) {
      console.error("❌ Database error:", err.sqlMessage);
      return res.status(500).send("Database error: " + err.sqlMessage);
    }

    if (results.length > 0) {
      return res.send("⚠️ Sorry! This table is already booked at this date and time.");
    } else {
      // Insert booking
      const insertQuery = `
        INSERT INTO booking (name, email, phone, date, time, guests, table_choice)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      db.query(insertQuery, [name, email, phone, date, time, guests, table_choice], (err2, result2) => {
        if (err2) {
          console.error("❌ Database error:", err2.sqlMessage);
          return res.status(500).send("Database error: " + err2.sqlMessage);
        }
        console.log("✅ Booking confirmed with ID:", result2.insertId);
        res.send("✅ Booking confirmed!");
      });
    }
  });
});

// ----------------------
// Orders Routes
// ----------------------
app.post("/order", (req, res) => {
  const { customer_name, phone, address, item_name, quantity, price } = req.body;

  if (!customer_name || !phone || !address || !item_name || !quantity || !price) {
    return res.status(400).send("⚠️ All order fields are required!");
  }

  const sql = `
    INSERT INTO orders (customer_name, phone, address, item_name, quantity, price, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(sql, [customer_name, phone, address, item_name, quantity, price], (err, result) => {
    if (err) {
      console.error("❌ Database error on INSERT:", err);
      return res.status(500).send("Database error: " + err.sqlMessage);
    }
    console.log("✅ Order inserted into DB with ID:", result.insertId);
    res.send("✅ Order placed successfully!");
  });
});

// Get all orders
app.get("/orders", (req, res) => {
  db.query("SELECT * FROM orders", (err, results) => {
    if (err) {
      console.error("❌ Fetch orders error:", err.sqlMessage);
      return res.status(500).send("Database error: " + err.sqlMessage);
    }
    res.json(results);
  });
});

// Delete an order by id
app.delete("/order/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM orders WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ Delete error:", err.sqlMessage);
      return res.status(500).send("Database error: " + err.sqlMessage);
    }
    res.send("✅ Order deleted successfully!");
  });
});

// ----------------------
// Start Server
// ----------------------
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
