const express = require('express')
const dotenv = require('dotenv')
dotenv.config()

const coursesRouter = require('./courses')
const modulesRouter = require('./modules')

const app = express()

app.use(express.json())

app.use('/courses', coursesRouter)
app.use('modules', modulesRouter)

app.listen(process.env.PORT, (err) => {
    console.log(`Server started at port ${process.env.PORT}`)
})