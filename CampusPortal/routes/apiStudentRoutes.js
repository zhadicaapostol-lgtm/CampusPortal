const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');

const router = express.Router();

function findStudentId(req, res) {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        res.status(400).json({ message: 'Student ID must be a valid MongoDB ObjectId.' });
        return null;
    }

    return id;
}

function isStudentObject(body) {
    return body !== null && typeof body === 'object' && !Array.isArray(body);
}

function studentFields(body) {
    return {
        name: body.name,
        email: body.email,
        course: body.course,
        yearLevel: body.yearLevel,
    };
}

function getPositiveInteger(value, fallback, fieldName, max = Number.MAX_SAFE_INTEGER) {
    if (value === undefined) return fallback;

    if (typeof value !== 'string' || !/^\d+$/.test(value)) {
        return { error: `${fieldName} must be a positive integer.` };
    }

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > max) {
        return { error: `${fieldName} must be between 1 and ${max}.` };
    }

    return parsed;
}

router.get('/', async (req, res) => {
    const page = getPositiveInteger(req.query.page, 1, 'page');
    if (typeof page === 'object') {
        return res.status(400).json({ message: page.error });
    }

    const limit = getPositiveInteger(req.query.limit, 10, 'limit', 100);
    if (typeof limit === 'object') {
        return res.status(400).json({ message: limit.error });
    }

    const filter = {};
    if (req.query.studentId !== undefined) {
        if (typeof req.query.studentId !== 'string' || !mongoose.isObjectIdOrHexString(req.query.studentId)) {
            return res.status(400).json({ message: 'studentId must be a valid MongoDB ObjectId.' });
        }

        filter._id = req.query.studentId;
    }

    const skip = (page - 1) * limit;
    if (!Number.isSafeInteger(skip)) {
        return res.status(400).json({ message: 'page is too large for the selected limit.' });
    }

    const [students, total] = await Promise.all([
        Student.find(filter)
            .sort({ createdAt: 1, _id: 1 })
            .skip(skip)
            .limit(limit),
        Student.countDocuments(filter),
    ]);

    res.json({
        students,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    });
});

router.get('/:id', async (req, res) => {
    const id = findStudentId(req, res);
    if (id === null) return;

    const student = await Student.findById(id);
    if (!student) {
        return res.status(404).json({ message: 'Student not found.' });
    }

    res.json(student);
});

router.post('/', async (req, res) => {
    if (!isStudentObject(req.body)) {
        return res.status(400).json({ message: 'Request body must be a student object.' });
    }

    const student = await Student.create(studentFields(req.body));

    res.status(201)
        .location(`/api/students/${student.id}`)
        .json(student);
});

router.put('/:id', async (req, res) => {
    const id = findStudentId(req, res);
    if (id === null) return;

    if (!isStudentObject(req.body)) {
        return res.status(400).json({ message: 'Request body must be a student object.' });
    }

    const student = await Student.findById(id);
    if (!student) {
        return res.status(404).json({ message: 'Student not found.' });
    }

    student.set(studentFields(req.body));
    await student.save();
    res.json(student);
});

router.delete('/:id', async (req, res) => {
    const id = findStudentId(req, res);
    if (id === null) return;

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
        return res.status(404).json({ message: 'Student not found.' });
    }

    res.status(204).end();
});

router.use((req, res) => {
    res.status(404).json({ message: 'API endpoint not found.' });
});

module.exports = router;
