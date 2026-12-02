import express from "express"
import mongoose from "mongoose"
//import cors from "cors"

process.loadEnvFile()
const PORT = process.env.PORT
const URI_DB = process.env.URI_DB

const app = express()
app.use(express.json())
//app.use(cors())

const connectMongoDb = async (uri) => {
  try {
    // mongodb://localhost:27017
    await mongoose.connect(uri)
    console.log("Conectado a MongoDb")
  } catch (error) {
    console.log("No se pudo conectar a MongoDb")
  }
}

app.listen(PORT, () => {
  connectMongoDb(URI_DB)
  console.log(`Servidor en escucha por el puerto http://localhost:${PORT}`)
})

app.get("/books", (req,res) => {
    res.json([])
})