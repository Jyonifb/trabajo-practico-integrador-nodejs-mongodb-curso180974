import express from "express"
import mongoose from "mongoose"
import cors from "cors"

process.loadEnvFile()
const PORT = process.env.PORT
const URI_DB = process.env.URI_DB

const app = express()
app.use(express.json())
app.use(cors())

const connectMongoDb = async (uri) => {
  try {
    // mongodb://localhost:27017
    await mongoose.connect(uri)
    console.log("Conectado a MongoDb")
  } catch (error) {
    console.log("No se pudo conectar a MongoDb")
  }
}


const bookSchema = new mongoose.Schema({
    title:{type: String, required: true},
    author: {type: String, required: true},
    year: {type: Number},
    genre:{type: String, default: "generica"},    
},{
    versionKey:false
})

const Book = mongoose.model("Book", bookSchema)

// GET Status
app.get("/", (req, res) => {
  res.json({
    status: {
      ok: true,
      description: "All Systems Operational"
    }
  })
})

// GET Books
app.get("/books", async (req,res) => {

    const books = await Book.find()
    res.json(books)
})

// CREATE - POST Book
app.post("/books", async (req,res) => {
  const body = req.body
  const {title, author, year } = body
  const currentYear = new Date().getFullYear()

  if (!title || !author) {
    return res.status(400).json({ error: "Datos invalidos, para crear un libro se requiere al menos título y autor" })
  }

  if (year > currentYear) {
    return res.status(400).json({ error: `El año de no puede ser mayor al año actual` })
  }

  const foundBook = await Book.findOne({ title })

  if (foundBook) {
    return res.status(409).json({ error: "El libro ya existe en la base de datos" })
  }

    
    const newBook = await Book.create(body)
    res.status(201).json(newBook)
})

// UPDATE Book
app.patch("/books/:id", async (req, res) => {
  const id = req.params.id
  const body = req.body
  const updatedBook = await Book.findByIdAndUpdate(id, body, { new: true })
  if (!updatedBook) {
    return res.status(404).json({ error: "El libro no se encuentra en nuestra base de datos" })
  }
  res.json(updatedBook)
})

// Delete Book
app.delete("/books/:id", async (req, res) => {
  try {
    const id = req.params.id
    const deletedBook = await Book.findByIdAndDelete(id)
    if (!deletedBook) {
      return res.status(404).json({ error: "El libro no se encuentra en nuestra base de datos" })
    }
    res.json({ message: "Libro borrado exitosamente" })
  } catch (error) {
    if (error.name === "CastError") {
      res.status(400).json({ error: "El ID debe ser formato ObjectID" })
    }
    res.status(500).json({ error: "Error, intenta más tarde..." })
  }
})


app.listen(PORT, () => {
  connectMongoDb(URI_DB)
  console.log(`Servidor en escucha por el puerto http://localhost:${PORT}`)
})

