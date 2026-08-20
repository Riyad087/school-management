require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "School Management System API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "School Management System API is running"
    });
});

app.get("/api/health/db", async (req, res, next) => {
    try {
        await pool.query("SELECT 1 AS connection_test");

        res.status(200).json({
            success: true,
            message: "Database connected successfully"
        });
    } catch (error) {
        next(error);
    }
});

app.use("/api/auth", authRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

app.use((error, req, res, next) => {
    console.error("Server error:", error.message);

    res.status(error.status || 500).json({
        success: false,
        message: error.status ? error.message : "An internal server error occurred"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        const connection = await pool.getConnection();
        connection.release();
        console.log("Database connection established successfully.");
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

startServer();
