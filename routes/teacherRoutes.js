const express = require('express');
const mongoose = require('mongoose');
const Teacher = require('../models/Teacher');

const router = express.Router();

function getTeacherId(req, res) {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        res.status(400).json({ message: 'Teacher ID must be a valid MongoDB ObjectId.' });
        return null;
    }

    return id;
}

function teacherFields(body) {
    return {
        name: body.name,
        email: body.email,
        department: body.department,
        subject: body.subject,
    };
}

function isTeacherObject(body) {
    return body !== null && typeof body === 'object' && !Array.isArray(body);
}

router.get('/', async (req, res) => {
    const teachers = await Teacher.find().sort({ createdAt: -1 });
    res.json(teachers);
});

router.get('/:id', async (req, res) => {
    const id = getTeacherId(req, res);
    if (id === null) return;

    const teacher = await Teacher.findById(id);
    if (!teacher) {
        return res.status(404).json({ message: 'Teacher not found.' });
    }

    res.json(teacher);
});

router.post('/', async (req, res) => {
    if (!isTeacherObject(req.body)) {
        return res.status(400).json({ message: 'Request body must be a teacher object.' });
    }

    const teacher = await Teacher.create(teacherFields(req.body));
    res.status(201)
        .location(`/api/teachers/${teacher.id}`)
        .json(teacher);
});

router.put('/:id', async (req, res) => {
    const id = getTeacherId(req, res);
    if (id === null) return;

    if (!isTeacherObject(req.body)) {
        return res.status(400).json({ message: 'Request body must be a teacher object.' });
    }

    const teacher = await Teacher.findById(id);
    if (!teacher) {
        return res.status(404).json({ message: 'Teacher not found.' });
    }

    teacher.set(teacherFields(req.body));
    await teacher.save();
    res.json(teacher);
});

router.delete('/:id', async (req, res) => {
    const id = getTeacherId(req, res);
    if (id === null) return;

    const teacher = await Teacher.findByIdAndDelete(id);
    if (!teacher) {
        return res.status(404).json({ message: 'Teacher not found.' });
    }

    res.status(204).end();
});

module.exports = router;
