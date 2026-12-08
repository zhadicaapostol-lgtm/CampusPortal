
require('dotenv').config();

const express = require("express");
const path = require("node:path");
const mongoose = require("mongoose");

const studentRoutes = require("./routes/studentRoutes");
const teacherRoutes = require("./routes/teacherRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
const publicDirectory = path.join(__dirname, "public");

app.use(express.static(publicDirectory));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/students", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            message: "The student database is not connected yet."
        });
    }
    next();
}, studentRoutes);

app.use("/api/teachers", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            message: "The teacher database is not connected yet."
        });
    }
    next();
}, teacherRoutes);

app.get("/", (req, res) => {
    res.sendFile(path.join(publicDirectory, "home.html"));
});

app.get("/home", (req, res) => {
    res.sendFile(path.join(publicDirectory, "home.html"));
});

app.get("/contact", (req, res) => {
    res.sendFile(path.join(publicDirectory, "contact.html"));
});

app.get("/dashboard", (req, res) => {
    res.sendFile(path.join(publicDirectory, "dashboard.html"));
});

app.get("/students", (req, res) => {
    res.sendFile(path.join(publicDirectory, "students.html"));
});

app.get("/teachers", (req, res) => {
    res.sendFile(path.join(publicDirectory, "teachers.html"));
});

app.use((req, res) => {
    res.status(404).send("404 - Page Not Found");
});

app.use((error, req, res, next) => {
    console.error(error);

    if (req.originalUrl.startsWith("/api/")) {
        if (
            error.name === "ValidationError" ||
            error.name === "CastError" ||
            error.status === 400
        ) {
            return res.status(400).json({ message: error.message });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "A record with that email address already exists."
            });
        }

        return res.status(500).json({
            message: "Something went wrong while processing the record request."
        });
    }

    next(error);
});

// Connect MongoDB first, then start server
async function startServer() {
    try {
        const mongoUri = process.env.MONGODB_URI;

        if (!mongoUri) {
            throw new Error("MONGODB_URI environment variable is missing.");
        }

        await mongoose.connect(mongoUri);

        console.log("MongoDB Connected!");
        console.log("Database:", mongoose.connection.db?.databaseName || "connected");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
}

startServer();
