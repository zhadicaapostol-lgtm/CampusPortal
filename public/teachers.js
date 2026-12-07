const teacherForm = document.querySelector('#teacher-form');
const teacherList = document.querySelector('#teacher-list');
const formTitle = document.querySelector('#form-title');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit');
const formMessage = document.querySelector('#form-message');
const listMessage = document.querySelector('#list-message');
const teacherSearch = document.querySelector('#teacher-search');

const demoTeachers = [
    { _id: 'demo-teacher-001', name: 'Morgan Lee', email: 'teacher1@example.com', department: 'Information Technology', subject: 'Web Development' },
    { _id: 'demo-teacher-002', name: 'Riley Cruz', email: 'teacher2@example.com', department: 'Business', subject: 'Management' },
    { _id: 'demo-teacher-003', name: 'Taylor Quinn', email: 'teacher3@example.com', department: 'Information Technology', subject: 'Database Systems' },
];

let editingTeacherId = null;
let allTeachers = demoTeachers.map((teacher) => ({ ...teacher }));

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
    cell.textContent = value ?? '';
    if (className) cell.className = className;
    row.append(cell);
    return cell;
}

function renderTeachers(teachers, emptyMessage = 'No sample teacher records.') {
    teacherList.replaceChildren();

    if (teachers.length === 0) {
        const row = document.createElement('tr');
        const cell = addCell(row, emptyMessage, 'empty-state');
        cell.colSpan = 6;
        teacherList.append(row);
        return;
    }

    for (const teacher of teachers) {
        const row = document.createElement('tr');
        const idCell = addCell(row, teacher._id.slice(-6), 'teacher-id');
        idCell.title = teacher._id;
        addCell(row, teacher.name, 'teacher-name');
        addCell(row, teacher.email);
        addCell(row, teacher.department);
        addCell(row, teacher.subject);

        const actions = document.createElement('td');
        actions.className = 'row-actions';

        const editButton = document.createElement('button');
        editButton.className = 'row-button';
        editButton.type = 'button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => beginEdit(teacher));

        const deleteButton = document.createElement('button');
        deleteButton.className = 'row-button delete-button';
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => deleteTeacher(teacher));

        actions.append(editButton, deleteButton);
        row.append(actions);
        teacherList.append(row);
    }
}

function renderFilteredTeachers() {
    const query = teacherSearch.value.trim().toLocaleLowerCase();
    const filteredTeachers = allTeachers.filter((teacher) =>
        [teacher._id, teacher.name, teacher.email, teacher.department, teacher.subject]
            .some((value) => String(value).toLocaleLowerCase().includes(query))
    );

    renderTeachers(filteredTeachers, query ? 'No sample teachers match your search.' : 'No sample teacher records.');
}

function loadTeachers() {
    renderFilteredTeachers();
    showMessage(listMessage, 'Public demo: sample records only. Changes reset when this page is refreshed.');
}

function beginEdit(teacher) {
    editingTeacherId = teacher._id;
    teacherForm.elements.name.value = teacher.name;
    teacherForm.elements.email.value = teacher.email;
    teacherForm.elements.department.value = teacher.department;
    teacherForm.elements.subject.value = teacher.subject;
    formTitle.textContent = 'Update sample teacher';
    submitButton.textContent = 'Save changes';
    cancelEditButton.hidden = false;
    showMessage(formMessage, `Editing ${teacher.name}.`);
    teacherForm.elements.name.focus();
}

function resetForm() {
    editingTeacherId = null;
    teacherForm.reset();
    formTitle.textContent = 'Add sample teacher';
    submitButton.textContent = 'Add sample teacher';
    cancelEditButton.hidden = true;
    showMessage(formMessage);
}

function deleteTeacher(teacher) {
    if (!window.confirm(`Remove ${teacher.name} from this demo? This will not change the database.`)) return;

    allTeachers = allTeachers.filter((record) => record._id !== teacher._id);
    if (editingTeacherId === teacher._id) resetForm();
    loadTeachers();
    showMessage(formMessage, 'Sample record removed from this demo.', 'success');
}

teacherForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(teacherForm);
    const teacher = {
        name: data.get('name').trim(),
        email: data.get('email').trim(),
        department: data.get('department').trim(),
        subject: data.get('subject').trim(),
    };

    if (editingTeacherId) {
        allTeachers = allTeachers.map((record) =>
            record._id === editingTeacherId ? { ...teacher, _id: record._id } : record
        );
    } else {
        allTeachers.unshift({ ...teacher, _id: `demo-teacher-${Date.now()}` });
    }

    resetForm();
    showMessage(formMessage, 'Sample record updated in this demo only.', 'success');
    loadTeachers();
});

cancelEditButton.addEventListener('click', resetForm);
document.querySelector('#refresh-teachers').addEventListener('click', loadTeachers);
teacherSearch.addEventListener('input', renderFilteredTeachers);
loadTeachers();
