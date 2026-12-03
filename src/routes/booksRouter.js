import { Router } from "express"
import { getBooks, getBookById, filtersBooks, postBook, patchBook, deleteBook } from "../controllers/booksControllers.js"

const booksRouter = Router()

// SEARCH Books
booksRouter.get("/search", filtersBooks)

// GET Books
booksRouter.get("/", getBooks)

// GET Book by Id
booksRouter.get("/:id", getBookById)

// CREATE - POST Book
booksRouter.post("/", postBook)

// UPDATE Book
booksRouter.patch("/:id", patchBook)

// DELETE Book
booksRouter.delete("/:id", deleteBook)

export  {  booksRouter }