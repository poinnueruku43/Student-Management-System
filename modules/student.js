
const fs = require("fs");
const path = require("path");

const filePath = path.join(
    __dirname,
    "../data/students.json"
);

// Read all students
function getStudents() {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
}

// Save students
function saveStudents(students) {
    fs.writeFileSync(
        filePath,
        JSON.stringify(students, null, 2)
    );
}

// Add student
function addStudent(student) {
    const students = getStudents();

    const newId = students.length > 0
        ? Math.max(...students.map(s => s.id)) + 1
        : 1;

    student.id = newId;
    students.push(student);

    saveStudents(students);

    return student;
}

// Update student
function updateStudent(id, updatedData) {
    const students = getStudents();

    const index = students.findIndex(
        student => student.id === id
    );

    if (index === -1) {
        return null;
    }

    students[index] = {
        ...students[index],
        ...updatedData,
        id
    };

    saveStudents(students);

    return students[index];
}

// Delete student
function deleteStudent(id) {
    const students = getStudents();

    const filteredStudents = students.filter(
        student => student.id !== id
    );

    if (filteredStudents.length === students.length) {
        return false;
    }

    saveStudents(filteredStudents);

    return true;
}

// Get individual student
function getStudentById(id) {
    const students = getStudents();

    return students.find(student => student.id === id);
}

module.exports = {
    getStudents,
    getStudentById,
    addStudent,
    updateStudent,
    deleteStudent
};
