const studentForm = document.querySelector('#student-form');
const studentList = document.querySelector('#student-list');
const formTitle = document.querySelector('#form-title');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit');
const formMessage = document.querySelector('#form-message');
const listMessage = document.querySelector('#list-message');
const studentSearch = document.querySelector('#student-search');
const modeLabel = document.querySelector('#page-mode-label');
const pageDescription = document.querySelector('#page-description');
const recordsTitle = document.querySelector('#records-title');

let editingStudentId = null;
let allStudents = [];

function showMessage(element, message = '', kind = '') {
    element.textContent = message;
    if (kind) {
        element.dataset.kind = kind;
    } else {
        delete element.dataset.kind;
    }
}

async function requestStudents(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: 'same-origin',
        headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...options.headers,
        },
    });

    if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || 'The request could not be completed.');
    }

    return response.status === 204 ? null : response.json();
}

function addCell(row, value, className = '') {
    const cell = document.createElement('td');
    cell.textContent = value;
    if (className) cell.className = className;
    row.append(cell);
    return cell;
}

function renderStudents(students, emptyMessage = 'No student records yet.') {
    studentList.replaceChildren();

    if (students.length === 0) {
        const row = document.createElement('tr');
        const cell = addCell(row, emptyMessage, 'empty-state');
        cell.colSpan = 6;
        studentList.append(row);
        return;
    }

    for (const student of students) {
        const row = document.createElement('tr');
        const idCell = addCell(row, `${student._id.slice(0, 8)}…`, 'student-id');
        idCell.title = student._id;
        addCell(row, student.name, 'student-name');
        addCell(row, student.email);
        addCell(row, student.course);
        addCell(row, `${student.yearLevel}${student.yearLevel === 1 ? 'st' : student.yearLevel === 2 ? 'nd' : student.yearLevel === 3 ? 'rd' : 'th'}`);

        const actions = document.createElement('td');
        actions.className = 'row-actions';

        const editButton = document.createElement('button');
        editButton.className = 'row-button';
        editButton.type = 'button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => beginEdit(student));

        const deleteButton = document.createElement('button');
        deleteButton.className = 'row-button delete-button';
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => deleteStudent(student));

        actions.append(editButton, deleteButton);
        row.append(actions);
        studentList.append(row);
    }
}

function renderFilteredStudents() {
    const query = studentSearch.value.trim().toLocaleLowerCase();
    const filteredStudents = allStudents.filter((student) =>
        [student._id, student.name, student.email, student.course, student.yearLevel]
            .some((value) => String(value).toLocaleLowerCase().includes(query))
    );

    renderStudents(filteredStudents, 'No students match your search.');
}

async function loadStudents() {
    showMessage(listMessage, 'Loading student records from MongoDB...');
    try {
        const result = await requestStudents('/api/students?limit=100');
        allStudents = Array.isArray(result) ? result : (result.students || []);
        renderFilteredStudents();
        showMessage(listMessage, 'Showing records from the connected MongoDB database.');
    } catch (error) {
        allStudents = [];
        renderFilteredStudents();
        showMessage(listMessage, error.message, 'error');
    }
}

function beginEdit(student) {
    editingStudentId = student._id;
    studentForm.elements.name.value = student.name;
    studentForm.elements.email.value = student.email;
    studentForm.elements.course.value = student.course;
    studentForm.elements.yearLevel.value = student.yearLevel;
    formTitle.textContent = 'Update student';
    submitButton.textContent = 'Save changes';
    cancelEditButton.hidden = false;
    showMessage(formMessage, `Editing ${student.name}.`);
    studentForm.elements.name.focus();
}

function resetForm() {
    editingStudentId = null;
    studentForm.reset();
    formTitle.textContent = 'Mag dagdag ng student';
    submitButton.textContent = 'Add student';
    cancelEditButton.hidden = true;
    showMessage(formMessage);
}

async function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}'s student record?`)) return;

    try {
        await requestStudents(`/api/students/${encodeURIComponent(student._id)}`, { method: 'DELETE' });
        if (editingStudentId === student._id) resetForm();
        await loadStudents();
        showMessage(formMessage, 'Student record deleted.', 'success');
    } catch (error) {
        showMessage(listMessage, error.message, 'error');
    }
}

studentForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = new FormData(studentForm);
    const student = {
        name: data.get('name').trim(),
        email: data.get('email').trim(),
        course: data.get('course').trim(),
        yearLevel: Number(data.get('yearLevel')),
    };
    const wasEditing = Boolean(editingStudentId);
    const url = wasEditing
        ? `/api/students/${encodeURIComponent(editingStudentId)}`
        : '/api/students';

    submitButton.disabled = true;
    try {
        await requestStudents(url, {
            method: wasEditing ? 'PUT' : 'POST',
            body: JSON.stringify(student),
        });

        resetForm();
        showMessage(formMessage, wasEditing ? 'Student details updated.' : 'Student added to MongoDB.', 'success');
        await loadStudents();
    } catch (error) {
        showMessage(formMessage, error.message, 'error');
    } finally {
        submitButton.disabled = false;
    }
});

cancelEditButton.addEventListener('click', resetForm);
document.querySelector('#refresh-students').addEventListener('click', loadStudents);
studentSearch.addEventListener('input', renderFilteredStudents);

async function initializeStudentPage() {
    try {
        const response = await fetch('/runtime-config', { cache: 'no-store' });
        if (!response.ok) throw new Error('Could not confirm the database connection. Refresh the page.');

        const config = await response.json();
        modeLabel.textContent = config.database
            ? `MongoDB: ${config.database}`
            : 'MongoDB connected';
        pageDescription.textContent = 'Manage student records stored in the connected MongoDB database.';
        recordsTitle.textContent = 'All students';
        resetForm();
        await loadStudents();
    } catch (error) {
        allStudents = [];
        renderStudents([]);
        showMessage(listMessage, error.message, 'error');
    }
}

initializeStudentPage();
