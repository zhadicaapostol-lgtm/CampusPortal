const teacherForm = document.querySelector('#teacher-form');
const teacherList = document.querySelector('#teacher-list');
const formTitle = document.querySelector('#form-title');
const submitButton = document.querySelector('#submit-button');
const cancelEditButton = document.querySelector('#cancel-edit');
const formMessage = document.querySelector('#form-message');
const listMessage = document.querySelector('#list-message');
const teacherSearch = document.querySelector('#teacher-search');
const modeLabel = document.querySelector('#page-mode-label');
const pageDescription = document.querySelector('#page-description');
const recordsTitle = document.querySelector('#records-title');

const demoTeachers = [
    { _id: 'demo-teacher-001', name: 'Morgan Lee', email: 'teacher1@example.com', department: 'Information Technology', subject: 'Web Development' },
    { _id: 'demo-teacher-002', name: 'Riley Cruz', email: 'teacher2@example.com', department: 'Business', subject: 'Management' },
    { _id: 'demo-teacher-003', name: 'Taylor Quinn', email: 'teacher3@example.com', department: 'Information Technology', subject: 'Database Systems' },
];

let demoMode = true;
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
        const idCell = addCell(row, demoMode ? teacher._id.slice(-6) : `${teacher._id.slice(0, 8)}…`, 'teacher-id');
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

    const emptyMessage = demoMode ? 'No sample teachers match your search.' : 'No teachers match your search.';
    renderTeachers(filteredTeachers, emptyMessage);
}

async function loadTeachers() {
    if (demoMode) {
        renderFilteredTeachers();
        showMessage(listMessage, 'Public demo: sample records only. Changes reset when this page is refreshed.');
        return;
    }

    showMessage(listMessage, 'Loading local teacher records...');
    try {
        const result = await requestTeachers('/api/teachers?limit=100');
        allTeachers = Array.isArray(result) ? result : (result.teachers || []);
        renderFilteredTeachers();
        showMessage(listMessage, 'Showing records from your local MongoDB database.');
    } catch (error) {
        allTeachers = [];
        renderFilteredTeachers();
        showMessage(listMessage, error.message, 'error');
    }
}

function beginEdit(teacher) {
    editingTeacherId = teacher._id;
    teacherForm.elements.name.value = teacher.name;
    teacherForm.elements.email.value = teacher.email;
    teacherForm.elements.department.value = teacher.department;
    teacherForm.elements.subject.value = teacher.subject;
    formTitle.textContent = demoMode ? 'Update sample teacher' : 'Update teacher';
    submitButton.textContent = 'Save changes';
    cancelEditButton.hidden = false;
    showMessage(formMessage, `Editing ${teacher.name}.`);
    teacherForm.elements.name.focus();
}

function resetForm() {
    editingTeacherId = null;
    teacherForm.reset();
    formTitle.textContent = demoMode ? 'Add sample teacher' : 'Add teacher';
    submitButton.textContent = demoMode ? 'Add sample teacher' : 'Add teacher';
    cancelEditButton.hidden = true;
    showMessage(formMessage);
}

async function deleteTeacher(teacher) {
    if (!window.confirm(`Remove ${teacher.name}${demoMode ? ' from this demo' : "'s record"}?${demoMode ? ' This will not change the database.' : ''}`)) return;

    try {
        if (demoMode) {
            allTeachers = allTeachers.filter((record) => record._id !== teacher._id);
        } else {
            await requestTeachers(`/api/teachers/${encodeURIComponent(teacher._id)}`, { method: 'DELETE' });
        }

        if (editingTeacherId === teacher._id) resetForm();
        await loadTeachers();
        showMessage(formMessage, demoMode ? 'Sample record removed from this demo.' : 'Teacher record deleted.', 'success');
    } catch (error) {
        showMessage(listMessage, error.message, 'error');
    }
}

teacherForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = new FormData(teacherForm);
    const teacher = {
        name: data.get('name').trim(),
        email: data.get('email').trim(),
        department: data.get('department').trim(),
        subject: data.get('subject').trim(),
    };

    try {
        if (demoMode) {
            if (editingTeacherId) {
                allTeachers = allTeachers.map((record) =>
                    record._id === editingTeacherId ? { ...teacher, _id: record._id } : record
                );
            } else {
                allTeachers.unshift({ ...teacher, _id: `demo-teacher-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` });
            }
        } else {
            const url = editingTeacherId
                ? `/api/teachers/${encodeURIComponent(editingTeacherId)}`
                : '/api/teachers';
            await requestTeachers(url, {
                method: editingTeacherId ? 'PUT' : 'POST',
                body: JSON.stringify(teacher),
            });
        }

        const message = demoMode
            ? 'Sample record updated in this demo only.'
            : (editingTeacherId ? 'Teacher details updated.' : 'Teacher added to your local database.');
        resetForm();
        showMessage(formMessage, message, 'success');
        await loadTeachers();
    } catch (error) {
        showMessage(formMessage, error.message, 'error');
    }
});

cancelEditButton.addEventListener('click', resetForm);
document.querySelector('#refresh-teachers').addEventListener('click', loadTeachers);
teacherSearch.addEventListener('input', renderFilteredTeachers);

async function initializeTeacherPage() {
    try {
        const response = await fetch('/runtime-config', { cache: 'no-store' });
        if (!response.ok) throw new Error('Could not load the app mode. Refresh the page.');
        const config = await response.json();
        demoMode = config.demoMode === true;

        modeLabel.textContent = demoMode ? 'Public demo' : 'Local development';
        pageDescription.textContent = demoMode
            ? 'Explore fictional sample records. This public demo is not connected to the teacher database.'
            : 'Manage teacher records in your local MongoDB database. Changes save while the local server is running.';
        recordsTitle.textContent = demoMode ? 'Sample teachers' : 'All teachers';
        resetForm();
        allTeachers = demoMode ? demoTeachers.map((teacher) => ({ ...teacher })) : [];
        await loadTeachers();
    } catch (error) {
        allTeachers = [];
        renderTeachers([]);
        showMessage(listMessage, error.message, 'error');
    }
}

initializeTeacherPage();
