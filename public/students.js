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

const demoStudents = [
    { _id: 'demo-student-001', name: 'Alex Rivera', email: 'student1@example.com', course: 'BSIT', yearLevel: 2 },
    { _id: 'demo-student-002', name: 'Jamie Santos', email: 'student2@example.com', course: 'BSBA', yearLevel: 3 },
    { _id: 'demo-student-003', name: 'Casey Morgan', email: 'student3@example.com', course: 'BSIT', yearLevel: 4 },
];

let demoMode = true;
let editingStudentId = null;
let allStudents = demoStudents.map((student) => ({ ...student }));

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
        const idCell = addCell(row, demoMode ? student._id.slice(-6) : `${student._id.slice(0, 8)}…`, 'student-id');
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

    const emptyMessage = demoMode ? 'No sample students match your search.' : 'No students match your search.';
    renderStudents(filteredStudents, emptyMessage);
}

async function loadStudents() {
    if (demoMode) {
        renderFilteredStudents();
        showMessage(listMessage, 'Public demo: sample records only. Changes reset when this page is refreshed.');
        return;
    }

    showMessage(listMessage, 'Loading local student records...');
    try {
        const result = await requestStudents('/api/students?limit=100');
        allStudents = Array.isArray(result) ? result : (result.students || []);
        renderFilteredStudents();
        showMessage(listMessage, 'Showing records from your local MongoDB database.');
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
    formTitle.textContent = demoMode ? 'Update sample student' : 'Update student';
    submitButton.textContent = 'Save changes';
    cancelEditButton.hidden = false;
    showMessage(formMessage, `Editing ${student.name}.`);
    studentForm.elements.name.focus();
}

function resetForm() {
    editingStudentId = null;
    studentForm.reset();
    formTitle.textContent = demoMode ? 'Add sample student' : 'Add student';
    submitButton.textContent = demoMode ? 'Add sample student' : 'Add student';
    cancelEditButton.hidden = true;
    showMessage(formMessage);
}

async function deleteStudent(student) {
    if (!window.confirm(`Remove ${student.name}${demoMode ? ' from this demo' : "'s record"}?${demoMode ? ' This will not change the database.' : ''}`)) return;

    try {
        if (demoMode) {
            allStudents = allStudents.filter((record) => record._id !== student._id);
        } else {
            await requestStudents(`/api/students/${encodeURIComponent(student._id)}`, { method: 'DELETE' });
        }

        if (editingStudentId === student._id) resetForm();
        await loadStudents();
        showMessage(formMessage, demoMode ? 'Sample record removed from this demo.' : 'Student record deleted.', 'success');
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

    try {
        if (demoMode) {
            if (editingStudentId) {
                allStudents = allStudents.map((record) =>
                    record._id === editingStudentId ? { ...student, _id: record._id } : record
                );
            } else {
                allStudents.unshift({ ...student, _id: `demo-student-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` });
            }
        } else {
            const url = editingStudentId
                ? `/api/students/${encodeURIComponent(editingStudentId)}`
                : '/api/students';
            await requestStudents(url, {
                method: editingStudentId ? 'PUT' : 'POST',
                body: JSON.stringify(student),
            });
        }

        const message = demoMode
            ? 'Sample record updated in this demo only.'
            : (editingStudentId ? 'Student details updated.' : 'Student added to your local database.');
        resetForm();
        showMessage(formMessage, message, 'success');
        await loadStudents();
    } catch (error) {
        showMessage(formMessage, error.message, 'error');
    }
});

cancelEditButton.addEventListener('click', resetForm);
document.querySelector('#refresh-students').addEventListener('click', loadStudents);
studentSearch.addEventListener('input', renderFilteredStudents);

async function initializeStudentPage() {
    try {
        const response = await fetch('/runtime-config', { cache: 'no-store' });
        if (!response.ok) throw new Error('Could not load the app mode. Refresh the page.');
        const config = await response.json();
        demoMode = config.demoMode === true;

        modeLabel.textContent = demoMode ? 'Public demo' : 'Local development';
        pageDescription.textContent = demoMode
            ? 'Explore fictional sample records. This public demo is not connected to the student database.'
            : 'Manage student records in your local MongoDB database. Changes save while the local server is running.';
        recordsTitle.textContent = demoMode ? 'Sample students' : 'All students';
        resetForm();
        allStudents = demoMode ? demoStudents.map((student) => ({ ...student })) : [];
        await loadStudents();
    } catch (error) {
        allStudents = [];
        renderStudents([]);
        showMessage(listMessage, error.message, 'error');
    }
}

initializeStudentPage();
