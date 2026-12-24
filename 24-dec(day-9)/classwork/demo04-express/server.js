const express = require('express')
const dotenv = require('dotenv')
dotenv.config()

const db = require('./db')
const {success, error} = require('./utils')

const app = express()

app.use(express.json())


app.get("/courses", async (req, res) => {
    const sql = 'SELECT * FROM courses'
    const[rows] = await db.execute(sql)

    res.json(success(rows))
})

app.get("/courses/:courseid", async (req, res) => {
    const sql = "SELECT * FROM courses WHERE course_id = ?"
    const [row] = await db.execute(sql, [req.params.courseid])

    if (row[0])
        res.json(success(row[0]))
    else
        res.status(404).json(error('course not found'))
})

app.post("/courses", async (req, res) => {
    const sql = "INSERT INTO courses (course_name, description, start_date, end_date, total_planned_hours) VALUES (?, ?, ?, ?, ?)"
    const {course_name, description, start_date, end_date, total_planned_hours} = req.body

    const [result] = await db.execute(sql, [course_name, description, start_date, end_date, total_planned_hours])

    if(result.affectedRows === 1)
        res.json(success({id: result.insertId, course_name, description, start_date, end_date, total_planned_hours}))
    else
        res.json(error("course not added"))
})

app.put("/courses/:courseid", async (req, res) => {
    const sql = "UPDATE courses SET course_name=?, description=?, start_date=?, end_date=?, total_planned_hours=? WHERE course_id = ?"
    const {course_name, description, start_date, end_date, total_planned_hours} = req.body

    const [result] = await db.execute(sql, [course_name, description, start_date, end_date, total_planned_hours, req.params.courseid])

    if (result.affectedRows === 1)
        res.json(success("course details updated"))
    else
        res.status(404).json(error("course does not exist"))
})

app.patch("/courses/:courseid/status/:newstatus", async (req, res) => {
    const sql = "UPDATE courses SET status = ? WHERE course_id = ?"
    const [result] = await db.execute(sql, [req.params.newstatus, req.params.courseid])

    if (result.affectedRows === 1)
        res.json(success("course details updated"))
    else
        res.status(404).json(error("course does not exist"))
})

app.delete("/courses/:courseid", async (req, res) => {
    const sql = "DELETE FROM courses WHERE course_id = ?"
    const [result] = await db.execute(sql, [req.params.courseid])

    if (result.affectedRows === 1)
        res.json(success("course deleted"))
    else
        res.status(404).json(error("course does not exist"))
})



app.listen(process.env.PORT, (err) => {
    console.log(`server started at port ${process.env.PORT}`)
})