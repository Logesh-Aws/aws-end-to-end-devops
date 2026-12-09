
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/employees", employeeRoutes);

app.get("/", (req, res) => {
    res.send("AWS DevOps Project Backend is Running!");
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "UP",
        message: "Backend is healthy"
    });
});

app.get("/db-health", (req, res) => {
    db.query("SELECT 1 AS result", (err, results) => {
        if (err) {
            return res.status(500).json({
                status: "DOWN",
                message: "Database connection failed"
            });
        }

        res.status(200).json({
            status: "UP",
            message: "MySQL connection successful",
            result: results[0].result
        });
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

