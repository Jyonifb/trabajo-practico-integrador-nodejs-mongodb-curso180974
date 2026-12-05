import { Book } from "../models/bookModel.js"
import { HTTP_MESSAGES } from "../constants/index.js"
import mongoose from "mongoose"
import { successResponse } from "../utils/index.js"
import { errorResponse } from "../utils/index.js"
import { bookSchema } from "../validators/bookvalidators.js"
  
const filtersBooks = async (req, res) => {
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

}

// GET Books
const getBooks = async (req,res) => {
  try{
    const books = await Book.find()
    res.json(successResponse(books, "Libros Obtenidos con Exito" ))
  }
  catch (error){
    if (error.name === "MongooseError") {
      return res.status(500).json(errorResponse(
        HTTP_MESSAGES.mongooseError, 
        error.message
        )
      )
    }
    }
    res.status(500).json(errorResponse(
        HTTP_MESSAGES.getErrorBooks,
        error.message
      )
    )
}

// GET Book by Id
const getBookById = async (req,res) => {
  try{

    const id = req.params.id

    const book = await Book.findById(id)
    res.json(successResponse(book, "Libro Obtenido con Exito" ))
  }
  catch (error){
    if (error.name === "MongooseError") {
      return res.status(500).json(errorResponse( HTTP_MESSAGES.mongooseError, error.message))
    }
    res.status(500).json(errorResponse(HTTP_MESSAGES.getErrorBooks, error.message))
  }  
}

// CREATE - POST Book
const postBook = async (req,res) => {
  try {
    const body = req.body


 /*const {title, author, year } = body
  const currentYear = new Date().getFullYear()

  if (!title || !author) {
    return res.status(400).json({ error: "Datos invalidos, para crear un libro se requiere al menos título y autor" })
  }

  if (year > currentYear) {
    return res.status(400).json({ error: `El año de no puede ser mayor al año actual` })
  }*/

  const validation = bookSchema.safeParse(body)

  if(!validation){
    const errors = validation.error.issues.map(e => ({
            origin: e.path[0],
            message: e.message
        }))
         return res.status(400).json(
         errorResponse(
              "Error de validación",
          errors
        )
      )
    }

  const foundBook = await Book.findOne({
      title: validation.data.title
    })

  if (foundBook) {
    return res.status(409).json(errorResponse("El libro ya existe en la base de datos", error.message))
  }

    
    const newBook = await Book.create(body)

    res.status(201).json(successResponse(newBook, "Libro creado exitosamente")
    )
  } catch (error) {

    if (error.name === "ValidationError") {
      return res.status(400).json(
        errorResponse(
          "Error de validación de Mongoose",
          error.message
        )
      )
    }

    // Error de duplicado
    if (error.code === 11000) {
      return res.status(409).json(
        errorResponse(
          "El libro ya existe en la base de datos"
        )
      )
    }

    res.status(500).json(errorResponse(HTTP_MESSAGES.createErrorBook, error.message))
  }
}

// UPDATE Book
const patchBook = async (req, res) => {
  try {
    const id = req.params.id
    const body = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(
        errorResponse(
          "ID inválido, debe ser en formato ObjectId"
        ))
    }

    const validation = bookSchema.partial().safeParse(body)

    if(!validation){
        const errors = validation.error.issues.map(e => ({
                origin: e.path[0],
                message: e.message
            }))
            return res.status(400).json(
            errorResponse(
                "Error de validación",
            errors
            )
        )
    }

    if (Object.keys(validation.data).length === 0) {
      return res.status(400).json(
        errorResponse(
          "Se requiere al menos un campo para actualizar"
        )
      )
    }

    if (validation.data.title) {
      const foundBook = await Film.findOne({
        title: validation.data.title,
        _id: { $ne: id }
    })

     if (foundBook) {
        return res.status(409).json(
          errorResponse(
            "Ya existe otro libro con este título"
          )
        )
      }
    }

    const updatedBook = await Book.findByIdAndUpdate(
      id,
      validation.data,
      {
        new: true,
        runValidators: true
      })


    if (!updatedBook) {
        return res.status(404).json(errorResponse("El libro no se encuentra en la base de datos" ))
  }
  res.json(successResponse(updatedBook, "Libro actualizado exitosamente"))

  } catch (error) {
     if (error.name === "ValidationError") {
      return res.status(400).json(
        errorResponse(
          "Error de validación de Mongoose",
          error.message
        )
      )
    }

    return res.status(500).json(
      errorResponse(
        HTTP_MESSAGES.patchErrorBook,
        error.message
      )
    )
  }
}

// DELETE Book
const deleteBook = async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(
        errorResponse(
          "ID inválido, debe ser en formato ObjectId"
        )
      )
    }

    const deletedBook = await Book.findByIdAndDelete(id)

    if (!deletedBook) {
      return res.status(404).json(
        errorResponse( "El libro no se encuentra en la base de datos"))
    }
    res.json(successResponse(deleteBook, "Libro borrado exitosamente"))
  } catch (error) {
    res.status(500).json(
      errorResponse("Error, intenta más tarde...", error.message))
  }
}

export { getBooks, getBookById, filtersBooks, postBook, patchBook, deleteBook }