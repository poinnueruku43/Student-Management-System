const fs = require("fs");
const path = require("path");

const filePath = path.join(
    __dirname,
    "../data/attendance.json"
);

function getAttendance() {
    return JSON.parse(
        fs.readFileSync(filePath, "utf-8")
    );
}

function getAttendanceByDate(date) {
    const data = getAttendance();

    return data.find(a => a.date === date);
}

function saveAttendance(date, records) {
    const data = getAttendance();

    const index = data.findIndex(
        a => a.date === date
    );

    const attendance = { date, records };

    if (index === -1) {
        data.push(attendance);
    } else {
        data[index] = attendance;
    }

    fs.writeFileSync(
        filePath,
        JSON.stringify(data, null, 2)
    );

    return attendance;
}

module.exports = {
    getAttendanceByDate,
    saveAttendance
};