import { User } from "../models/userModel.js"
import bcryptjs from "bcryptjs"
import jwt from "jsonwebtoken"
import mongoose from "mongoose"
import { successResponse, errorResponse } from "../utils/index.js"
import { registerSchema, loginSchema } from "../validators/userValidators.js"



// OBTENER USUARIOS

const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password")

        return res.json(
        successResponse(users, "Usuarios obtenidos con éxito")
        )
    } catch (error) {
        console.log(error)

        return res.status(500).json(
        errorResponse("Error al obtener los usuarios", error.message)
        )
    }
}

// REGISTRAR USUARIO

const registerUsers = async (req, res) => {
    try {
    /*if (!req.body) {
      return res.status(400).json({ error: "Para agregar un usuario se necesita la información requerida" })
    }

    const body = req.body
    const { name, email, password } = body

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Todos los datos son requeridos" })
    }

     // validación de datos
    if (!email.endsWith("@gmail.com")) {
      return res.status(400).json({ error: "El correo es solo valido con gmail" })
    }*/

    const validation = registerSchema.safeParse(req.body)

    if (!validation.success) {
      const errors = validation.error.issues.map(e => ({
        origin: e.path[0],
        message: e.message
      }))

      return res.status(400).json(
        errorResponse("Error de validación", errors)
      )
    }

    const { name, email, password } = validation.data

    const foundUser = await User.findOne({ email })

    if (foundUser) {
      return res.status(409).json("Este correo ya se encuentra en uso", error.message )
    }

    const passwordEncrypted = await bcryptjs.hash(password, 10)

    // OK
    const newUser = await User.create({
      name,
      email,
      password: passwordEncrypted
    })

    return res.json(successResponse(newUser, "Usuario creado exitosamente"))
  } catch (error) {
     if (error.code === 11000) {
      return res.status(409).json(
        errorResponse("Este correo ya se encuentra en uso")
      )
    }

    if (error.name === "ValidationError") {
      return res.status(400).json(
        errorResponse("Error de validación", error.message)
      )
    }

    return res.status(500).json(
      errorResponse("Error interno del servidor", error.message)
    )
  }
}

// LOGIN USUARIO

const loginUser = async (req,res) => {
  try{
    /*const {email, password} = req.body

    if (!email || !password) {
        return res.status(400).json({error: "El correo y la contraseña son obligatorios"})       
    }*/
    
    const validation = loginSchema.safeParse(req.body)

    if (!validation.success) {
      const errors = validation.error.issues.map(e => ({
        origin: e.path[0],
        message: e.message
      }))

      return res.status(400).json(
        errorResponse("Error de validación", errors)
      )
    }

    const { email, password } = validation.data


    const foundUser = await User.findOne({email})

    if (!foundUser) {
      return res.status(401).json({ error: "Credenciales invalidas" })
    }

    const passwordValidated = await bcryptjs.compare(password, foundUser.password)

    if (!passwordValidated) {
      return res.status(401).json({ error: "Credenciales invalidas" })
    }

    const token = jwt.sign(
      {
        id: foundUser._id,
        name: foundUser.name,
        email: foundUser.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h"
      }
    )
    res.json(successResponse(token, "Login Exitoso"))
  }
  catch (error){
     return res.status(500).json(
      errorResponse("Error interno del servidor", error.message)
    )
  }  
}


const getUserById = async (req,res) => {
  try{

    const id = req.params.id

    if (!mongoose.isValidObjectId(id)) {
        const error = new Error("ID no valido")
        error.name = "invalidId"
        throw error
    }
    
    //const foundUser = await User.findOne({_id: id})
    const foundUser = await User.findById(id)

    res.json(successResponse(foundUser, "Usuario encontrado exitosamente"))
  }
  catch (error){
    if (error.name === "MongooseError") {
      return res.status(500).json("Error de Servidor Mongoose" , error.message)
    }
    res.status(500).json("Error interno del Servidor" , error.message)
  }  
}

export { getUsers, registerUsers, loginUser, getUserById }