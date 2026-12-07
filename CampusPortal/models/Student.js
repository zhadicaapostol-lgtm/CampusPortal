const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Student name is required.'],
        trim: true,
    },
    email: {
        type: String,
        required: [true, 'Email address is required.'],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
        unique: true,
        sparse: true,
    },
    course: {
        type: String,
        required: [true, 'Course is required.'],
        trim: true,
    },
    yearLevel: {
        type: Number,
        required: [true, 'Year level is required.'],
        min: [1, 'Year level must be at least 1.'],
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

module.exports = mongoose.model('Student', studentSchema);
