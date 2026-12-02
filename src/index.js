import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import { HTTP_MESSAGES } from "./constants/index.js"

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

app.get("/books/search", async (req, res) => {
  const { title, author, genre, year, yearFrom, yearTo, results, offset } = req.query
  const filters = {}

  if (title) {
    filters.title = new RegExp(title, "i")
  }

  if (author) {
    filters.author = new RegExp(author, "i")
  }

  if (genre) {
    filters.genre = new RegExp(genre, "i")
  }

   if (year) {
    filters.year = new Number(year)
  }

   if (yearFrom || yearTo) {
        filters.year = {}

        if (yearTo) {
        filters.year.$lte = Number(yearTo)
        }
        if (yearFrom) {
        filters.year.$gte = Number(yearFrom)
        }
        //console.log(filters)
    }

  const books = await Book.find(filters)
        .limit(results ? results : 0)
        .skip(offset ? offset : 0)
  res.json(books)

})

// GET Books
app.get("/books", async (req,res) => {
  try{
    const books = await Book.find()
    res.json(books)
  }
  catch (error){
    if (error.name === "MongooseError") {
      return res.status(500).json({ error: HTTP_MESSAGES.mongooseError })
    }
    res.status(500).json({error: HTTP_MESSAGES.getErrorBooks})
  }  
})

// GET Book by Id
app.get("/books/:id", async (req,res) => {
  try{
    const book = await Book.findOne()
    res.json(book)
  }
  catch (error){
    if (error.name === "MongooseError") {
      return res.status(500).json({ error: HTTP_MESSAGES.mongooseError })
    }
    res.status(500).json({error: HTTP_MESSAGES.getErrorBooks})
  }  
})

// CREATE - POST Book
app.post("/books", async (req,res) => {
  try {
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
  } catch (error) {
    res.status(500).json({ error: HTTP_MESSAGES.createErrorBook })
  }
})

// UPDATE Book
app.patch("/books/:id", async (req, res) => {
  try {
    const id = req.params.id
    const body = req.body

    if (!mongoose.isValidObjectId(id)) {
      const error = new Error("ID no valido")
      error.name = "invalidId"
      throw error
    }

    const updatedBook = await Book.findByIdAndUpdate(id, body, { new: true })
    if (!updatedBook) {
        return res.status(404).json({ error: "El libro no se encuentra en la base de datos" })
  }
  res.json(updatedBook)
  } catch (error) {
     if (error.name === "invalidId") {
      return res.status(400).json({ error: "ID invalido, debe ser en formato ObjectId" })
    }
    res.status(500).json({ error: HTTP_MESSAGES.patchErrorBook })
  }
})

// DELETE Book
app.delete("/books/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "ID invalido, debe ser en formato ObjectId" })
    }

    const deletedBook = await Book.findByIdAndDelete(id)
    if (!deletedBook) {
      return res.status(404).json({ error: "El libro no se encuentra en la base de datos" })
    }
    res.json({ message: "Libro borrado exitosamente" })
  } catch (error) {
    res.status(500).json({ error: "Error, intenta más tarde..." })
  }
})

app.use("", (req, res) => {
    res.status(404).json({ message: "No se encuentra el recurso" })
})


app.listen(PORT, () => {
  connectMongoDb(URI_DB)
  console.log(`Servidor en escucha por el puerto http://localhost:${PORT}`)
})

