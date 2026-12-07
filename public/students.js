const studentForm = document.querySelector("#student-form");
const studentList = document.querySelector("#student-list");
const formTitle = document.querySelector("#form-title");
const submitButton = document.querySelector("#submit-button");
const cancelEditButton = document.querySelector("#cancel-edit");
const formMessage = document.querySelector("#form-message");
const listMessage = document.querySelector("#list-message");
const studentSearch = document.querySelector("#student-search");

let editingStudentId = null;
let allStudents = [];

function showMessage(element, message = "", kind = "") {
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
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers,
        },
    });

    if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || "The request could not be completed.");
    }

    return response.status === 204 ? null : response.json();
}

function addCell(row, value, className = "") {
    const cell = document.createElement("td");
    cell.textContent = value;
    if (className) cell.className = className;
    row.append(cell);
    return cell;
}

function renderStudents(students, emptyMessage = "No student records yet.") {
    studentList.replaceChildren();

    if (students.length === 0) {
        const row = document.createElement("tr");
        const cell = addCell(row, emptyMessage, "empty-state");
        cell.colSpan = 6;
        studentList.append(row);
        return;
    }

    for (const student of students) {
        const row = document.createElement("tr");
        const idCell = addCell(row, `${student._id.slice(0, 8)}…`, "student-id");
        idCell.title = student._id;
        addCell(row, student.name, "student-name");
        addCell(row, student.email);
        addCell(row, student.course);
        addCell(row, `${student.yearLevel}${student.yearLevel === 1 ? "st" : student.yearLevel === 2 ? "nd" : student.yearLevel === 3 ? "rd" : "th"}`);

        const actions = document.createElement("td");
        actions.className = "row-actions";

        const editButton = document.createElement("button");
        editButton.className = "row-button";
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => beginEdit(student));

        const deleteButton = document.createElement("button");
        deleteButton.className = "row-button delete-button";
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteStudent(student));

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

    renderStudents(filteredStudents, query ? "No students match your search." : "No student records yet.");
}

async function loadStudents() {
    showMessage(listMessage, "Loading student records…");
    try {
        const result = await requestStudents("/api/students?limit=100");
        allStudents = Array.isArray(result) ? result : (result.students || []);
        renderFilteredStudents();
        showMessage(listMessage);
    } catch (error) {
        allStudents = [];
        renderStudents([]);
        showMessage(listMessage, error.message, "error");
    }
}

function beginEdit(student) {
    editingStudentId = student._id;
    studentForm.elements.name.value = student.name;
    studentForm.elements.email.value = student.email;
    studentForm.elements.course.value = student.course;
    studentForm.elements.yearLevel.value = student.yearLevel;
    formTitle.textContent = "Update student";
    submitButton.textContent = "Save changes";
    cancelEditButton.hidden = false;
    showMessage(formMessage, `Editing ${student.name}.`);
    studentForm.elements.name.focus();
}

function resetForm() {
    editingStudentId = null;
    studentForm.reset();
    formTitle.textContent = "Add student";
    submitButton.textContent = "Add student";
    cancelEditButton.hidden = true;
    showMessage(formMessage);
}

async function deleteStudent(student) {
    if (!window.confirm(`Are you sure you want to delete ${student.name}'s student record? This action cannot be undone.`)) return;

    try {
        await requestStudents(`/api/students/${encodeURIComponent(student._id)}`, { method: "DELETE" });
        if (editingStudentId === student._id) resetForm();
        showMessage(listMessage, `${student.name} was deleted.`, "success");
        await loadStudents();
    } catch (error) {
        showMessage(listMessage, error.message, "error");
    }
}

studentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage(formMessage, "Saving student…");

    const data = new FormData(studentForm);
    const student = {
        name: data.get("name").trim(),
        email: data.get("email").trim(),
        course: data.get("course").trim(),
        yearLevel: Number(data.get("yearLevel")),
    };
    const url = editingStudentId
        ? `/api/students/${encodeURIComponent(editingStudentId)}`
        : "/api/students";

    try {
        await requestStudents(url, {
            method: editingStudentId ? "PUT" : "POST",
            body: JSON.stringify(student),
        });
        const successMessage = editingStudentId ? "Student details updated." : "Student added successfully.";
        resetForm();
        showMessage(formMessage, successMessage, "success");
        await loadStudents();
    } catch (error) {
        showMessage(formMessage, error.message, "error");
    }
});

cancelEditButton.addEventListener("click", resetForm);
document.querySelector("#refresh-students").addEventListener("click", loadStudents);
studentSearch.addEventListener("input", renderFilteredStudents);
loadStudents();
