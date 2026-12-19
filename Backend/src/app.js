const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")

const app = express()

app.set("trust proxy", 1)

const defaultOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "https://prep-ai-beige-six.vercel.app",
    "https://prep-08pb0ges4-vinit-832d.vercel.app"
]

const envOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((origin) => origin.trim().replace(/\/+$/, "")).filter(Boolean)
    : []

const allowedOrigins = new Set([...defaultOrigins, ...envOrigins])
const vercelProjectPattern = /^https:\/\/(prep(-ai)?-[a-z0-9-]+|[a-z0-9-]+-vinit-832d)\.vercel\.app$/

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true)
        }

        const normalizedOrigin = origin.trim().replace(/\/+$/, "")
        if (allowedOrigins.has(normalizedOrigin) || vercelProjectPattern.test(normalizedOrigin)) {
            return callback(null, true)
        }

        return callback(null, false)
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204
}

app.use(cors(corsOptions))
app.options("/{*path}", cors(corsOptions))
app.use(express.json())
app.use(cookieParser())

app.get("/", (req, res) => {
    res.status(200).json({ status: "ok", message: "PrepAI backend is running" })
})

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Global Error Handler caught:", err)
    res.status(err.status || 500).json({
        message: err.message || "An unexpected error occurred.",
        error: process.env.NODE_ENV === "development" ? err.stack : undefined
    })
})

module.exports = app