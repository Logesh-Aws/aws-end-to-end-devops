
const db = require("../config/db");

// GET: Retrieve all employees
exports.getAllEmployees = (req, res) => {
    db.query("SELECT * FROM employees", (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.status(200).json(results);
    });
};

// GET: Retrieve employee by ID
exports.getEmployeeById = (req, res) => {
    const { id } = req.params;

    db.query(
        "SELECT * FROM employees WHERE id = ?",
        [id],
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Employee not found"
                });
            }

            res.status(200).json(results[0]);
        }
    );
};

// POST: Create employee
exports.createEmployee = (req, res) => {
    const { name, email, department, designation, salary } = req.body;

    if (!name || !email || !department) {
        return res.status(400).json({
            message: "Name, email and department are required"
        });
    }

    const sql = `
        INSERT INTO employees
        (name, email, department, designation, salary)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, email, department, designation || null, salary ?? null],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: "Employee created successfully",
                employeeId: result.insertId
            });
        }
    );
};

// PUT: Update employee
exports.updateEmployee = (req, res) => {
    const { id } = req.params;
    const { name, email, department, designation, salary } = req.body;

    if (!name || !email || !department) {
        return res.status(400).json({
            message: "Name, email and department are required"
        });
    }

    const sql = `
        UPDATE employees
        SET name = ?, email = ?, department = ?, designation = ?, salary = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [name, email, department, designation || null, salary ?? null, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Employee not found"
                });
            }

            res.status(200).json({
                message: "Employee updated successfully"
            });
        }
    );
};

// DELETE: Remove employee
exports.deleteEmployee = (req, res) => {
    const { id } = req.params;

    db.query(
        "DELETE FROM employees WHERE id = ?",
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Employee not found"
                });
            }

            res.status(200).json({
                message: "Employee deleted successfully"
            });
        }
    );
};

