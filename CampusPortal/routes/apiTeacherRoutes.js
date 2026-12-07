const express = require('express');
const mongoose = require('mongoose');
const Teacher = require('../models/Teacher');

const router = express.Router();

function findTeacherId(req, res) {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        res.status(400).json({ message: 'Teacher ID must be a valid MongoDB ObjectId.' });
        return null;
    }

    return id;
}

function isTeacherObject(body) {
    return body !== null && typeof body === 'object' && !Array.isArray(body);
}

function teacherFields(body) {
    return {
        name: body.name,
        email: body.email,
        department: body.department,
        subject: body.subject,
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

    const filters = [];
    if (req.query.teacherId !== undefined) {
        if (typeof req.query.teacherId !== 'string' || !mongoose.isObjectIdOrHexString(req.query.teacherId)) {
            return res.status(400).json({ message: 'teacherId must be a valid MongoDB ObjectId.' });
        }

        filters.push({ _id: req.query.teacherId });
    }

    if (req.query.search !== undefined) {
        if (typeof req.query.search !== 'string' || req.query.search.length > 100) {
            return res.status(400).json({ message: 'search must be text no longer than 100 characters.' });
        }

        const search = req.query.search.trim();
        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const searchOptions = [
                { name: { $regex: escapedSearch, $options: 'i' } },
                { email: { $regex: escapedSearch, $options: 'i' } },
                { department: { $regex: escapedSearch, $options: 'i' } },
                { subject: { $regex: escapedSearch, $options: 'i' } },
            ];

            if (mongoose.isObjectIdOrHexString(search)) {
                searchOptions.push({ _id: search });
            }

            filters.push({ $or: searchOptions });
        }
    }

    const filter = filters.length > 1 ? { $and: filters } : filters[0] || {};
    const skip = (page - 1) * limit;
    if (!Number.isSafeInteger(skip)) {
        return res.status(400).json({ message: 'page is too large for the selected limit.' });
    }

    const [teachers, total] = await Promise.all([
        Teacher.find(filter)
            .sort({ createdAt: 1, _id: 1 })
            .skip(skip)
            .limit(limit),
        Teacher.countDocuments(filter),
    ]);

    res.json({
        teachers,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    });
});

router.get('/:id', async (req, res) => {
    const id = findTeacherId(req, res);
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
    const id = findTeacherId(req, res);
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
    const id = findTeacherId(req, res);
    if (id === null) return;

    const teacher = await Teacher.findByIdAndDelete(id);
    if (!teacher) {
        return res.status(404).json({ message: 'Teacher not found.' });
    }

    res.status(204).end();
});

router.use((req, res) => {
    res.status(404).json({ message: 'API endpoint not found.' });
});

module.exports = router;
