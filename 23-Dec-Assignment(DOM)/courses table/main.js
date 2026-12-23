const mysql = require('mysql2/promise')
const dotenv = require('dotenv')

dotenv.config()

const db = mysql.createPool(
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_APPDB,
        connectionLimit: 10,
        waitForConnections: true
    }
);

async function getAllCourses() {
    try {
        const [rows, cols] = await db.execute("SELECT *FROM courses")
        return rows
    }
    catch (err) {
        return err;
    }
}

async function getCourserById(courseId) {
    try {
        const sql = "SELECT *FROM courses WHERE course_id = ?"
        const [rows] = await db.execute(sql, [courseId])

        return rows[0] || null
    }
    catch (err) {
        return err;
    }
}

async function  createCourse(courseName, description, startDate, endDate, totalPlannedHours) {
    try {
        const sql = "INSERT INTO courses(course_name, description, start_date, end_date, total_planned_hours) VALUES(?,?,?,?,?)"
        const [result] = await db.execute(sql, [courseName, description, startDate, endDate, totalPlannedHours])

        return result
    }
    catch (err) {
        return err;
    }

}

async function  updateCourse(courseId, courseName, description, startDate, endDate, totalPlannedHours) {
    try {
        const sql = "UPDATE courses SET course_name =?, description=?, start_date=?, end_date=?, total_planned_hours=? WHERE course_id = ?"
        const [result] = await db.execute(sql, [courseName, description, startDate, endDate, totalPlannedHours, courseId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}

async function  updateCourseStatus(courseId, status) {
    try {
        const sql = "UPDATE courses SET status = ? WHERE course_id = ?"
        const [result] = await db.execute(sql, [status, courseId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}

async function deleteCourse(courseId) {
    try {
        const sql = "DELETE FROM courses WHERE course_id = ?"
        const [result] = await db.execute(sql, [courseId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}

async function getCoursesByStatus(status) {
    try {
        const sql = "SELECT *FROM courses WHERE status = ?"
        const [result] = await db.execute(sql, [status])

        return result || null
    }
    catch (err) {
        return err;
    }
}

async function main() {
    try {

        // let courses = await getAllCourses()
        // console.log(courses)


        // let courseId = 2
        // const coursewithId = await getCourserById(courseId)
        // console.log(coursewithId)



        // let result = await createCourse('DSA', 'logical thinking', '2026-09-22', '2026-10-22', 120)
        // console.log("Course inserted with id : ", result.insertId)


        // let result = await updateCourse(3, 'JAVA', 'description', '2026-12-25', '2027-01-22', 150)
        // console.log(result)



        // let result = await updateCourseStatus(3, 'active')
        // console.log(result)


        // let result = await deleteCourse(3)
        // console.log(result)



        let result = await getCoursesByStatus('active')
        console.log(result)
    }

    catch (err) {
        console.log("ERROR: ", err)
    }

    finally {
        await db.end()
    }
}

main()