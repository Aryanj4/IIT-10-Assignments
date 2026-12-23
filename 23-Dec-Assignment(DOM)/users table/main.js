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

async function getAllUsers() {
    try {
        const [rows, cols] = await db.execute("SELECT *FROM users")
        return rows
    }
    catch (err) {
        return err;
    }
}

async function getUserById(userId) {
    try {
        const sql = "SELECT *FROM users WHERE user_id = ?"
        const [rows] = await db.execute(sql, [userId])

        return rows[0] || null
    }
    catch (err) {
        return err;
    }
}

async function getUserByEmail(email) {
    try {
        const sql = "SELECT *FROM users WHERE email = ?"
        const [rows] = await db.execute(sql, [email])

        return rows[0] || null
    }
    catch (err) {
        return err;
    }
}

async function createUser(name, email, password, phone,
    designation, role) {
    try {
        const sql = "INSERT INTO users(name, email, password, phone, designation, role) VALUES(?,?,?,?,?,?)"
        const [result] = await db.execute(sql, [name, email, password, phone, designation, role])

        return result
    }
    catch (err) {
        return err;
    }

}

async function updateUser(userId, name, phone, designation) {
    try {
        const sql = "UPDATE users SET name =?, phone=?, designation=? WHERE user_id = ?"
        const [result] = await db.execute(sql, [name, phone, designation, userId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}

async function updateUserStatus(userId, status) {
    try {
        const sql = "UPDATE users SET status = ? WHERE user_id = ?"
        const [result] = await db.execute(sql, [status, userId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}

async function deleteUser(userId) {
    try {
        const sql = "DELETE FROM users WHERE user_id = ?"
        const [result] = await db.execute(sql, [userId])

        return result.affectedRows
    }
    catch (err) {
        return err;
    }
}

async function main() {
    try {

        // let users = await getAllUsers()
        // console.log(users)


        // let userId = 3
        // const userwithId = await getUserById(userId)
        // console.log(userwithId)


        // let email = 'coordinator@sunbeaminfo.com'
        // const userWithEmail = await getUserByEmail(email)
        // console.log(userWithEmail)


        // let result = await createUser('Mukesh', 'mukesh@gmail.com', '1234@#$%', '3244569723', 'MERN developer', 'staff')
        // console.log("User inserted with id : ", result.insertId)


        // let result = await updateUser(9, 'Ram', '9999997890', 'Python FullStack')
        // console.log(result)



        // let result = await updateUserStatus(9, 'inactive')
        // console.log(result)


        let result = await deleteUser(9)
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