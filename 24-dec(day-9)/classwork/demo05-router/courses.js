const express = require('express')
const db = require('./db')
const {success, error} = require('./utils')

const router = express.Router()


router.get("/", async (req, res) => {
    const sql = 'SELECT * FROM courses'
    const[rows] = await db.execute(sql)

    res.json(success(rows))
})

router.get("/:courseid", async (req, res) => {
    const sql = "SELECT * FROM courses WHERE course_id = ?"
    const [row] = await db.execute(sql, [req.params.courseid])

    if (row[0])
        res.json(success(row[0]))
    else
        res.status(404).json(error('course not found'))
})

router.post("/", async (req, res) => {
    const sql = "INSERT INTO courses (course_name, description, start_date, end_date, total_planned_hours) VALUES (?, ?, ?, ?, ?)"
    const {course_name, description, start_date, end_date, total_planned_hours} = req.body

    const [result] = await db.execute(sql, [course_name, description, start_date, end_date, total_planned_hours])

    if(result.affectedRows === 1)
        res.json(success({id: result.insertId, course_name, description, start_date, end_date, total_planned_hours}))
    else
        res.json(error("course not added"))
})

router.put("/:courseid", async (req, res) => {
    const sql = "UPDATE courses SET course_name=?, description=?, start_date=?, end_date=?, total_planned_hours=? WHERE course_id = ?"
    const {course_name, description, start_date, end_date, total_planned_hours} = req.body

    const [result] = await db.execute(sql, [course_name, description, start_date, end_date, total_planned_hours, req.params.courseid])
   
    res.json(success({count: result.affectedRows})) 
})

router.patch("/:courseid/status/:newstatus", async (req, res) => {
    const sql = "UPDATE courses SET status = ? WHERE course_id = ?"
    const [result] = await db.execute(sql, [req.params.newstatus, req.params.courseid])

    res.json(success({count: result.affectedRows})) 
})

router.delete("/:courseid", async (req, res) => {
    const sql = "DELETE FROM courses WHERE course_id = ?"
    const [result] = await db.execute(sql, [req.params.courseid])

    res.json(success({count: result.affectedRows})) 
})


module.exports = router