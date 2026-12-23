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


async function getAllModules() {
    try {
        const [rows, cols] = await db.execute("SELECT *FROM modules")
        return rows
    }
    catch (err) {
        return err;
    }
}


async function getModuleById(moduleId) {
    try {
        const sql = "SELECT *FROM modules WHERE module_id = ?"
        const [rows] = await db.execute(sql, [moduleId])

        return rows[0] || null
    }
    catch (err) {
        return err;
    }
}


async function getModulesByCourse(courseId) {
    try {
        const sql = "SELECT *FROM modules WHERE course_id = ?"
        const [rows] = await db.execute(sql, [courseId])

        return rows[0] || null
    }
    catch (err) {
        return err;
    }
}


async function createModule(courseId, moduleName, description, plannedHours) {
    try {
        const sql = "INSERT INTO modules(course_id, module_name, description, planned_hours) VALUES(?,?,?,?)"
        const [result] = await db.execute(sql, [courseId, moduleName, description, plannedHours])

        return result
    }
    catch (err) {
        return err;
    }
}


async function updateModule(moduleId, moduleName, description, plannedHours) {
    try {
        const sql = "UPDATE modules SET module_name =?, description=?, planned_hours=? WHERE module_id = ?"
        const [result] = await db.execute(sql, [moduleName, description, plannedHours, moduleId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}


async function updateModuleStatus(moduleId, status) {
    try {
        const sql = "UPDATE modules SET status = ? WHERE module_id = ?"
        const [result] = await db.execute(sql, [status, moduleId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}


async function deleteModule(moduleId) {
    try {
        const sql = "DELETE FROM modules WHERE module_id = ?"
        const [result] = await db.execute(sql, [moduleId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}

async function main() {

    try {
        // let modules = await getAllModules()
        // console.log(modules)

        // let moduleId = 2
        // const modulewithId = await getModuleById(moduleId)
        // console.log(modulewithId)

        //    let courseId = 2
        //     const coursewithId = await getModulesByCourse(courseId)
        //     console.log(coursewithId) 

        // let result = await createModule(1, 'MERN development', 'Express, NodeJS, REST APIs', 220)
        // console.log("Module inserted with id : ", result.insertId)

        // let result = await updateModule(3, 'JAVA development', 'description', 350)
        // console.log(result)


        // let result = await updateModuleStatus(3, 'pending')
        // console.log(result)


        let result = await deleteModule(3)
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