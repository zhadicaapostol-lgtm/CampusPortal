const studentForm = document.querySelector('#student-form');
const studentList = document.querySelector('#student-list');
const formTitle = document.querySelector('#form-title');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit');
const formMessage = document.querySelector('#form-message');
const listMessage = document.querySelector('#list-message');
const studentSearch = document.querySelector('#student-search');

const demoStudents = [
    { _id: 'demo-student-001', name: 'Alex Rivera', email: 'student1@example.com', course: 'BSIT', yearLevel: 2 },
    { _id: 'demo-student-002', name: 'Jamie Santos', email: 'student2@example.com', course: 'BSBA', yearLevel: 3 },
    { _id: 'demo-student-003', name: 'Casey Morgan', email: 'student3@example.com', course: 'BSIT', yearLevel: 4 },
];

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

function addCell(row, value, className = '') {
    const cell = document.createElement('td');
    cell.textContent = value;
    if (className) cell.className = className;
    row.append(cell);
    return cell;
}

function renderStudents(students, emptyMessage = 'No sample student records.') {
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
        const idCell = addCell(row, student._id.slice(-6), 'student-id');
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

    renderStudents(filteredStudents, query ? 'No sample students match your search.' : 'No sample student records.');
}

function loadStudents() {
    renderFilteredStudents();
    showMessage(listMessage, 'Public demo: sample records only. Changes reset when this page is refreshed.');
}

function beginEdit(student) {
    editingStudentId = student._id;
    studentForm.elements.name.value = student.name;
    studentForm.elements.email.value = student.email;
    studentForm.elements.course.value = student.course;
    studentForm.elements.yearLevel.value = student.yearLevel;
    formTitle.textContent = 'Update sample student';
    submitButton.textContent = 'Save changes';
    cancelEditButton.hidden = false;
    showMessage(formMessage, `Editing ${student.name}.`);
    studentForm.elements.name.focus();
}

function resetForm() {
    editingStudentId = null;
    studentForm.reset();
    formTitle.textContent = 'Add sample student';
    submitButton.textContent = 'Add sample student';
    cancelEditButton.hidden = true;
    showMessage(formMessage);
}

function deleteStudent(student) {
    if (!window.confirm(`Remove ${student.name} from this demo? This will not change the database.`)) return;

    allStudents = allStudents.filter((record) => record._id !== student._id);
    if (editingStudentId === student._id) resetForm();
    loadStudents();
    showMessage(formMessage, 'Sample record removed from this demo.', 'success');
}

studentForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(studentForm);
    const student = {
        name: data.get('name').trim(),
        email: data.get('email').trim(),
        course: data.get('course').trim(),
        yearLevel: Number(data.get('yearLevel')),
    };

    if (editingStudentId) {
        allStudents = allStudents.map((record) =>
            record._id === editingStudentId ? { ...student, _id: record._id } : record
        );
    } else {
        allStudents.unshift({ ...student, _id: `demo-student-${Date.now()}` });
    }

    resetForm();
    showMessage(formMessage, 'Sample record updated in this demo only.', 'success');
    loadStudents();
});

cancelEditButton.addEventListener('click', resetForm);
document.querySelector('#refresh-students').addEventListener('click', loadStudents);
studentSearch.addEventListener('input', renderFilteredStudents);
loadStudents();
