import { Router } from "express"
import { getUsers, registerUsers, loginUser, getUserById/*, filtersBooks/*, postUser, patchBook, deleteBook*/ } from "../controllers/usersControllers.js"

const usersRouter = Router()

// SEARCH Books
//booksRouter.get("/search", filtersBooks)

// GET Users
usersRouter.get("/", getUsers)

// POST - Register User
usersRouter.post("/register", registerUsers)

// POST - Register User
usersRouter.post("/login", loginUser)

// GET User by Id
usersRouter.get("/:id", getUserById)


// UPDATE User
//usersRouter.patch("/:id", patchUser)

// DELETE User
//usersRouter.delete("/:id", deleteUser)

export  {  usersRouter }