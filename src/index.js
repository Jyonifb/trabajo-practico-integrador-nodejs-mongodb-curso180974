import express from "express"
import cors from "cors"
import { booksRouter } from "./routes/booksRouter.js"
import { connectMongoDb } from "./config/connectMongoDb.js"
import { usersRouter } from "./routes/usersRouter.js"
import { authMiddleware } from "./middleware/authMiddleware.js"

process.loadEnvFile()
const PORT = process.env.PORT
const URI_DB = process.env.URI_DB

const app = express()
app.use(express.json())
app.use(cors())

// GET Status
app.get("/health", (req, res) => {
  try {
    res.json({
      status: {
        ok: true,
        description: "All Systems Operational"
      }
    })
  } catch (error) {
    res.status(500).json({ error: "Los servicios no se ecuentran disponibles" })
  }
})

// Router de Libros
app.use("/books", authMiddleware, booksRouter)

app.use("/users", usersRouter)

app.use("", (req, res) => {
    res.status(404).json({ message: "No se encuentra el recurso" })
})

app.listen(PORT, () => {
  connectMongoDb(URI_DB)
  console.log(`Servidor en escucha por el puerto http://localhost:${PORT}`)
})

