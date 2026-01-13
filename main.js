//Assignment 5
//Part 3
//1- Create the required tables for the retail store database based on the tables structure and relationships. (0.5 Grade)
import express from "express";
import cors from "cors";
import mysql2 from "mysql2";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const db = mysql2.createPool({
    host: "127.0.0.1",
    port: 3306,
    database: "small_retail_store",
    user: "root",
    password: "",
    connectionLimit: 10
});

db.getConnection((err, connection) => {
    if (err) console.error("Database connection failed:", err);
    else {
        console.log("Database connected");
        connection.release();
    }
});

app.get("/", (req, res) => {
    res.status(200).json({ message: "Server is running" });
});

// Add Supplier
app.post("/suppliers", (req, res) => {
    const { s_supplier_name, s_contact_number } = req.body;

    if (!s_supplier_name || !s_contact_number) {
        return res.status(400).json({ message: "Incomplete data" });
    }

    const sql = `
        INSERT INTO suppliers (s_supplier_name, s_contact_number)
        VALUES (?, ?)
    `;

    db.execute(sql, [s_supplier_name, s_contact_number], (err) => {
        if (err) return res.status(500).json({ message: "Insert failed", err });
        res.status(201).json({ message: "Supplier added successfully" });
    });
});

// Get all Suppliers
app.get("/suppliers", (req, res) => {
    db.execute("SELECT * FROM suppliers", (err, result) => {
        if (err) return res.status(500).json({ message: "Database error", err });
        res.json(result);
    });
});

// Add Product
app.post("/products", (req, res) => {
    const { p_productName, p_price, p_stock_quantity, p_supplier_id } = req.body;

    if (!p_productName || p_price == null || p_stock_quantity == null || !p_supplier_id) {
        return res.status(400).json({ message: "Incomplete data" });
    }

    const checkQuery = `SELECT p_product_id FROM products WHERE p_productName = ?`;
    db.execute(checkQuery, [p_productName], (err, result) => {
        if (err) return res.status(500).json({ message: "Database error", err });
        if (result.length > 0) return res.status(409).json({ message: "Product already exists" });

        const insertQuery = `
            INSERT INTO products (p_productName, p_price, p_stock_quantity, p_supplier_id)
            VALUES (?, ?, ?, ?)
        `;
        db.execute(insertQuery, [p_productName, p_price, p_stock_quantity, p_supplier_id], (err) => {
            if (err) return res.status(500).json({ message: "Insert failed", err });
            res.status(201).json({ message: "Product added successfully" });
        });
    });
});

// Get all Products
app.get("/products", (req, res) => {
    const sql = `
        SELECT p.*, s.s_supplier_name, s.s_contact_number
        FROM products p
        JOIN suppliers s ON p.p_supplier_id = s.s_supplier_id
    `;
    db.execute(sql, (err, result) => {
        if (err) return res.status(500).json({ message: "Database error", err });
        res.json(result);
    });
});

// Add Sale
app.post("/sales", (req, res) => {
    const { ss_product_id, ss_quantity_sold, ss_date_of_sale } = req.body;

    if (!ss_product_id || ss_quantity_sold == null || !ss_date_of_sale) {
        return res.status(400).json({ message: "Incomplete data" });
    }

    const sql = `
        INSERT INTO sales (ss_product_id, ss_quantity_sold, ss_date_of_sale)
        VALUES (?, ?, ?)
    `;
    db.execute(sql, [ss_product_id, ss_quantity_sold, ss_date_of_sale], (err) => {
        if (err) return res.status(500).json({ message: "Insert failed", err });
        res.status(201).json({ message: "Sale recorded successfully" });
    });
});

// Get all Sales
app.get("/sales", (req, res) => {
    const sql = `
        SELECT ss.*, p.p_productName, p.p_price
        FROM sales ss
        JOIN products p ON ss.ss_product_id = p.p_product_id
    `;
    db.execute(sql, (err, result) => {
        if (err) return res.status(500).json({ message: "Database error", err });
        res.json(result);
    });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
