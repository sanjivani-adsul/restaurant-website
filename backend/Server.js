
const express = require("express");
const mysql = require("mysql");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",       // default user in XAMPP
  password: "",       // leave empty if no password
  database: "Hotel"   // make sure this matches your DB name
});

db.connect(err => {
  if (err) throw err;
  console.log("✅ MySQL Connected...");
});

// API route for booking with table availability check
app.post("/book", (req, res) => {
  const { name, email, phone, date, time, guests, table_choice } = req.body;

  // Check if table is already booked
  const checkQuery = "SELECT * FROM booking WHERE table_choice=? AND date=? AND time=?";
  db.query(checkQuery, [table_choice, date, time], (err, results) => {
    if (err) return res.status(500).send("Database error: " + err.sqlMessage);

    if (results.length > 0) {
      return res.send("⚠️ Sorry! This table is already booked at this date & time.");
    }

    // Table is free, insert booking
    const insertQuery = "INSERT INTO booking (name, email, phone, date, time, guests, table_choice) VALUES (?, ?, ?, ?, ?, ?, ?)";
    db.query(insertQuery, [name, email, phone, date, time, guests, table_choice], (err2, result2) => {
      if (err2) {
        if (err2.code === "ER_DUP_ENTRY") {
          return res.send("⚠️ Sorry! This table is already booked at this date & time.");
        }
        return res.status(500).send("Database error: " + err2.sqlMessage);
      }
      res.send("✅ Booking confirmed!");
    });
  });
});



const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));



