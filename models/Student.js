const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Student name is required."],
        trim: true,
    },
    email: {
        type: String,
        required: [true, "Email address is required."],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."],
        unique: true,
    },
    course: {
        type: String,
        required: [true, "Course is required."],
        trim: true,
    },
    yearLevel: {
        type: Number,
        required: [true, "Year level is required."],
        min: [1, "Year level must be at least 1."],
        max: [4, "Year level cannot be greater than 4."],
        validate: {
            validator: Number.isInteger,
            message: "Year level must be a whole number.",
        },
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model("Student", studentSchema);
