const express = require("express");
const mongoose = require("mongoose");
const Student = require("../models/Student");

const router = express.Router();

function getStudentId(req, res) {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        res.status(400).json({ message: "Student ID must be a valid MongoDB ObjectId." });
        return null;
    }

    return id;
}

function studentFields(body) {
    return {
        name: body.name,
        email: body.email,
        course: body.course,
        yearLevel: body.yearLevel,
    };
}

router.get("/", async (req, res) => {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
});

router.get("/:id", async (req, res) => {
    const id = getStudentId(req, res);
    if (id === null) return;

    const student = await Student.findById(id);
    if (!student) {
        return res.status(404).json({ message: "Student not found." });
    }

    res.json(student);
});

router.post("/", async (req, res) => {
    const student = await Student.create(studentFields(req.body ?? {}));
    res.status(201).json(student);
});

router.put("/:id", async (req, res) => {
    const id = getStudentId(req, res);
    if (id === null) return;

    const student = await Student.findById(id);
    if (!student) {
        return res.status(404).json({ message: "Student not found." });
    }

    student.set(studentFields(req.body ?? {}));
    await student.save();
    res.json(student);
});

router.delete("/:id", async (req, res) => {
    const id = getStudentId(req, res);
    if (id === null) return;

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
        return res.status(404).json({ message: "Student not found." });
    }

    res.status(204).end();
});

module.exports = router;
