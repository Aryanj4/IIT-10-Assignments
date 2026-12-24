const express = require('express')
const db = require('./db')
const {success, error} = require('./utils')

const router = express.Router()

router.get("/", async (req, res) => {
    const sql = 'SELECT * FROM modules'
    const [rows] = await db.execute(sql)

    res.json(success(rows))
})

router.get("/:moduleid", async (req, res) => {
    const sql = "SELECT * FROM modules WHERE module_id = ?"
    const [rows] = await db.execute(sql, [req.params.moduleid])

    if (rows[0])
        res.json(success(rows[0]))
    else
        res.status(404).json(error('module not found'))
})

router.post("/", async (req, res) => {
    const sql = "INSERT INTO modules (course_id, module_name, description, planned_hours, status) VALUES (?, ?, ?, ?, ?)"
    const {course_id, module_name, description, planned_hours, status} = req.body
    const values = [
        course_id,
        module_name,
        description === undefined ? null : description,
        planned_hours === undefined ? 0 : planned_hours,
        status === undefined ? 'pending' : status
    ]

    const [result] = await db.execute(sql, values)

    if (result.affectedRows === 1)
        res.json(success({module_id: result.insertId, course_id, module_name, description: values[2], planned_hours: values[3], status: values[4]}))
    else
        res.json(error("module not added"))
})

router.put("/:moduleid", async (req, res) => {
    const sql = "UPDATE modules SET course_id = ?, module_name = ?, description = ?, planned_hours = ? WHERE module_id = ?"
    const {course_id, module_name, description, planned_hours} = req.body
    const [result] = await db.execute(sql, [course_id, module_name, description, planned_hours, req.params.moduleid])

    res.json(success({count: result.affectedRows}))
})

router.patch("/:moduleid/status/:newstatus", async (req, res) => {
    const sql = "UPDATE modules SET status = ? WHERE module_id = ?"
    const [result] = await db.execute(sql, [req.params.newstatus, req.params.moduleid])

    res.json(success({count: result.affectedRows}))
})

router.delete("/:moduleid", async (req, res) => {
    const sql = "DELETE FROM modules WHERE module_id = ?"
    const [result] = await db.execute(sql, [req.params.moduleid])

    res.json(success({count: result.affectedRows}))
})

module.exports = router