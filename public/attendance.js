const ATTENDANCE_API = "/api/attendance";

let attendanceStudents = [];

// Load students
async function loadAttendance() {

    const date = document.getElementById(
        "attendanceDate"
    ).value;

    if (!date) {
        alert("Please select a date");
        return;
    }

    const response = await fetch("/api/students");
    attendanceStudents = await response.json();

    const result = await fetch(
        `${ATTENDANCE_API}?date=${date}`
    );

    const data = await result.json();

    const table = document.getElementById(
        "attendanceTableBody"
    );

    table.innerHTML = "";

    attendanceStudents.forEach(student => {

        const oldRecord = data.records.find(
            r => r.studentId === student.id
        );

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.id}</td>
            <td></td>
            <td></td>
            <td>
                <select id="status-${student.id}">
                    <option value="">Select</option>
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                </select>
            </td>
        `;

        row.children[1].textContent = student.name;
        row.children[2].textContent =
            student.registerNumber;

        table.appendChild(row);

        if (oldRecord) {
            document.getElementById(
                `status-${student.id}`
            ).value = oldRecord.status;
        }
    });

    showAttendanceReport(data.records);
}

// Save Attendance
async function saveAttendance() {

    const date = document.getElementById(
        "attendanceDate"
    ).value;

    if (!date) {
        alert("Please select a date");
        return;
    }

    const records = [];

    for (const student of attendanceStudents) {

        const status = document.getElementById(
            `status-${student.id}`
        );

        if (!status || !status.value) {
            alert("Mark all students attendance");
            return;
        }

        records.push({
            studentId: student.id,
            status: status.value
        });
    }

    const response = await fetch(
        ATTENDANCE_API,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                date,
                records
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        alert(result.message);
        return;
    }

    alert("Attendance saved successfully!");

    showAttendanceReport(records);
}

// Show Attendance Report
function showAttendanceReport(records) {

    const present = records.filter(
        r => r.status === "Present"
    );

    const absent = records.filter(
        r => r.status === "Absent"
    );

    document.getElementById(
        "presentCount"
    ).textContent = present.length;

    document.getElementById(
        "absentCount"
    ).textContent = absent.length;

    document.getElementById(
        "presentList"
    ).innerHTML = "";

    document.getElementById(
        "absentList"
    ).innerHTML = "";

    present.forEach(record => {

        const student = attendanceStudents.find(
            s => s.id === record.studentId
        );

        if (student) {
            const li = document.createElement("li");
            li.textContent = student.name;
            document.getElementById(
                "presentList"
            ).appendChild(li);
        }
    });

    absent.forEach(record => {

        const student = attendanceStudents.find(
            s => s.id === record.studentId
        );

        if (student) {
            const li = document.createElement("li");
            li.textContent = student.name;
            document.getElementById(
                "absentList"
            ).appendChild(li);
        }
    });
}