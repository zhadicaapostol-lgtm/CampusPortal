const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Teacher name is required.'],
        trim: true,
        maxlength: [100, 'Teacher name cannot be longer than 100 characters.'],
    },
    email: {
        type: String,
        required: [true, 'Email address is required.'],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
        maxlength: [254, 'Email address cannot be longer than 254 characters.'],
        unique: true,
        sparse: true,
    },
    department: {
        type: String,
        required: [true, 'Department is required.'],
        trim: true,
        maxlength: [100, 'Department cannot be longer than 100 characters.'],
    },
    subject: {
        type: String,
        required: [true, 'Subject is required.'],
        trim: true,
        maxlength: [100, 'Subject cannot be longer than 100 characters.'],
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

module.exports = mongoose.model('Teacher', teacherSchema);
