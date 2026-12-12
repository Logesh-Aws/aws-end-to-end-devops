
const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    ssl: false,
    authPlugins: {},
    enableKeepAlive: true,
    connectTimeout: 10000,
    // Local development only
    // Use TLS or a trusted server public key in production.
    insecureAuth: false,
    // Allows retrieval of the MySQL server RSA public key.
    // Do not use this on an untrusted network.
    allowPublicKeyRetrieval: true
});

db.connect((err) => {
    if (err) {
        console.error("MySQL connection failed:", err.message);
        return;
    }

    console.log("Connected to MySQL database successfully!");
});

module.exports = db;

