const http = require("http");
const fs = require("fs");
const path = require("path");

const {
    getStudents,
    getStudentById,
    addStudent,
    updateStudent,
    deleteStudent
} = require("./modules/student");

// Attendance module
const {
    getAttendanceByDate,
    saveAttendance
} = require("./modules/attendance");

const PORT = 3000;

// Send JSON response
function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
}

// Read request body
function getRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });

        req.on("error", reject);
    });
}

// Validate student details
function validateStudent(data) {
    const requiredFields = [
        "name",
        "registerNumber",
        "department",
        "year",
        "email",
        "phone"
    ];

    for (const field of requiredFields) {
        if (
            typeof data[field] !== "string" ||
            !data[field].trim()
        ) {
            return `${field} is required`;
        }
    }

    if (!/^\d{10}$/.test(data.phone)) {
        return "Phone must contain 10 digits";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        return "Enter a valid email address";
    }

    return null;
}

// Serve frontend files
function serveStaticFile(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const requestedPath = url.pathname;

    const allowedFiles = {
        "/": "index.html",
        "/index.html": "index.html",
        "/style.css": "style.css",
        "/script.js": "script.js",
        "/attendance.js": "attendance.js"
    };

    const fileName = allowedFiles[requestedPath];

    if (!fileName) {
        return false;
    }

    const filePath = path.join(
        __dirname,
        "public",
        fileName
    );

    const contentTypes = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "text/javascript"
    };

    const extension = path.extname(filePath);

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(500, {
                "Content-Type": "text/plain"
            });

            return res.end("Unable to load file");
        }

        res.writeHead(200, {
            "Content-Type": contentTypes[extension]
        });

        res.end(content);
    });

    return true;
}

// Main HTTP server
const server = http.createServer(async (req, res) => {

    const url = new URL(
        req.url,
        `http://${req.headers.host}`
    );

    const pathname = url.pathname;
    const method = req.method;

    // Frontend files
    if (method === "GET" && serveStaticFile(req, res)) {
        return;
    }

    // GET all students
    if (pathname === "/api/students" && method === "GET") {
        return sendJSON(res, 200, getStudents());
    }

    // GET one student
    const studentRoute = pathname.match(
        /^\/api\/students\/(\d+)$/
    );

    if (studentRoute && method === "GET") {
        const id = Number(studentRoute[1]);
        const student = getStudentById(id);

        if (!student) {
            return sendJSON(res, 404, {
                message: "Student not found"
            });
        }

        return sendJSON(res, 200, student);
    }

    // POST - Add student
    if (pathname === "/api/students" && method === "POST") {
        try {
            const data = await getRequestBody(req);
            const error = validateStudent(data);

            if (error) {
                return sendJSON(res, 400, {
                    message: error
                });
            }

            const student = addStudent(data);

            return sendJSON(res, 201, {
                message: "Student added successfully",
                student
            });

        } catch (error) {
            return sendJSON(res, 400, {
                message: "Invalid JSON data"
            });
        }
    }

    // PUT - Update student
    if (studentRoute && method === "PUT") {
        try {
            const id = Number(studentRoute[1]);
            const data = await getRequestBody(req);

            const error = validateStudent(data);

            if (error) {
                return sendJSON(res, 400, {
                    message: error
                });
            }

            const student = updateStudent(id, data);

            if (!student) {
                return sendJSON(res, 404, {
                    message: "Student not found"
                });
            }

            return sendJSON(res, 200, {
                message: "Student updated successfully",
                student
            });

        } catch (error) {
            return sendJSON(res, 400, {
                message: "Invalid JSON data"
            });
        }
    }

    // DELETE - Delete student
    if (studentRoute && method === "DELETE") {
        const id = Number(studentRoute[1]);
        const deleted = deleteStudent(id);

        if (!deleted) {
            return sendJSON(res, 404, {
                message: "Student not found"
            });
        }

        return sendJSON(res, 200, {
            message: "Student deleted successfully"
        });
    }

    // GET Attendance by Date
    if (
        pathname === "/api/attendance" &&
        method === "GET"
    ) {
        const date = url.searchParams.get("date");

        if (!date) {
            return sendJSON(res, 400, {
                message: "Please select a date"
            });
        }

        const attendance = getAttendanceByDate(date);

        return sendJSON(res, 200, attendance || {
            date,
            records: []
        });
    }

    // POST - Save Attendance
    if (
        pathname === "/api/attendance" &&
        method === "POST"
    ) {
        try {
            const data = await getRequestBody(req);

            if (
                !data.date ||
                !Array.isArray(data.records)
            ) {
                return sendJSON(res, 400, {
                    message: "Invalid attendance data"
                });
            }

            const validStudents = getStudents();

            for (const record of data.records) {
                const student = validStudents.find(
                    s => s.id === record.studentId
                );

                if (
                    !student ||
                    !["Present", "Absent"].includes(record.status)
                ) {
                    return sendJSON(res, 400, {
                        message: "Invalid student or status"
                    });
                }
            }

            const attendance = saveAttendance(
                data.date,
                data.records
            );

            return sendJSON(res, 200, {
                message: "Attendance saved successfully",
                attendance
            });

        } catch (error) {
            return sendJSON(res, 400, {
                message: "Invalid attendance data"
            });
        }
    }

    // Unknown route - MUST BE LAST
    return sendJSON(res, 404, {
        message: "Route not found"
    });

});

// Start server
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});