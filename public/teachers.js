const teacherForm = document.querySelector('#teacher-form');
const teacherList = document.querySelector('#teacher-list');
const formTitle = document.querySelector('#form-title');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit');
const formMessage = document.querySelector('#form-message');
const listMessage = document.querySelector('#list-message');
const teacherSearch = document.querySelector('#teacher-search');

let editingTeacherId = null;
let allTeachers = [];

function showMessage(element, message = '', kind = '') {
    element.textContent = message;
    if (kind) {
        element.dataset.kind = kind;
    } else {
        delete element.dataset.kind;
    }
}

async function requestTeachers(url, options = {}) {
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
    cell.textContent = value ?? '';
    if (className) cell.className = className;
    row.append(cell);
    return cell;
}

function renderTeachers(teachers, emptyMessage = 'No teacher records yet.') {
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
        const idCell = addCell(row, `${teacher._id.slice(0, 8)}…`, 'teacher-id');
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

    renderTeachers(filteredTeachers, query ? 'No teachers match your search.' : 'No teacher records yet.');
}

async function loadTeachers() {
    showMessage(listMessage, 'Loading teacher records...');

    try {
        const result = await requestTeachers('/api/teachers?limit=100');
        allTeachers = Array.isArray(result) ? result : (result.teachers || []);
        renderFilteredTeachers();
        showMessage(listMessage);
    } catch (error) {
        allTeachers = [];
        renderTeachers([]);
        showMessage(listMessage, error.message, 'error');
    }
}

function beginEdit(teacher) {
    editingTeacherId = teacher._id;
    teacherForm.elements.name.value = teacher.name;
    teacherForm.elements.email.value = teacher.email;
    teacherForm.elements.department.value = teacher.department;
    teacherForm.elements.subject.value = teacher.subject;
    formTitle.textContent = 'Update teacher';
    submitButton.textContent = 'Save changes';
    cancelEditButton.hidden = false;
    showMessage(formMessage, `Editing ${teacher.name}.`);
    teacherForm.elements.name.focus();
}

function resetForm() {
    editingTeacherId = null;
    teacherForm.reset();
    formTitle.textContent = 'Add teacher';
    submitButton.textContent = 'Add teacher';
    cancelEditButton.hidden = true;
    showMessage(formMessage);
}

async function deleteTeacher(teacher) {
    if (!window.confirm(`Are you sure you want to delete ${teacher.name}'s teacher record? This action cannot be undone.`)) return;

    try {
        await requestTeachers(`/api/teachers/${encodeURIComponent(teacher._id)}`, { method: 'DELETE' });
        if (editingTeacherId === teacher._id) resetForm();
        showMessage(listMessage, `${teacher.name} was deleted.`, 'success');
        await loadTeachers();
    } catch (error) {
        showMessage(listMessage, error.message, 'error');
    }
}

teacherForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    showMessage(formMessage, 'Saving teacher...');

    const data = new FormData(teacherForm);
    const teacher = {
        name: data.get('name').trim(),
        email: data.get('email').trim(),
        department: data.get('department').trim(),
        subject: data.get('subject').trim(),
    };
    const wasEditing = Boolean(editingTeacherId);
    const url = wasEditing
        ? `/api/teachers/${encodeURIComponent(editingTeacherId)}`
        : '/api/teachers';

    try {
        await requestTeachers(url, {
            method: wasEditing ? 'PUT' : 'POST',
            body: JSON.stringify(teacher),
        });
        const successMessage = wasEditing ? 'Teacher details updated.' : 'Teacher added successfully.';
        resetForm();
        showMessage(formMessage, successMessage, 'success');
        await loadTeachers();
    } catch (error) {
        showMessage(formMessage, error.message, 'error');
    }
});

cancelEditButton.addEventListener('click', resetForm);
document.querySelector('#refresh-teachers').addEventListener('click', loadTeachers);
teacherSearch.addEventListener('input', renderFilteredTeachers);

loadTeachers();
