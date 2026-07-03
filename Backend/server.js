require("dotenv").config()
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
const app = require("./src/app")
const connectToDB = require("./src/config/database")

const port = process.env.PORT || 3000

connectToDB().then(() => {
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`)
    })
}).catch(err => {
    console.error("Database connection failed", err)
    process.exit(1)
})