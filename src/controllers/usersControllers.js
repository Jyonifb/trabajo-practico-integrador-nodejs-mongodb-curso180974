import { User } from "../models/userModel.js"
import bcryptjs from "bcryptjs"
import { HTTP_MESSAGES } from "../constants/index.js"

const getUsers = async (req, res) => {
    const users = await User.find()
    res.json(users)
}

const registerUsers = async (req, res) => {
    try {
    if (!req.body) {
      return res.status(400).json({ error: "Para agregar un usuario se necesita la información requerida" })
    }

    const body = req.body
    const { name, email, password } = body

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Todos los datos son requeridos" })
    }

    const foundUser = await User.findOne({ email })

    if (foundUser) {
      return res.status(409).json({ error: "Este correo ya se encuentra en uso" })
    }

    const passwordEncrypted = await bcryptjs.hash(password, 10)

    // OK
    const newUser = await User.create({
      name,
      email,
      password: passwordEncrypted
    })

    return res.json(newUser)
  } catch (error) {
    res.status(500).json({ error: "Error interno del servidor" })
  }
}

const loginUser = async (req,res) => {
  try{
    const {email, password} = req.body

    if (!email || !password) {
        return res.status(400).json({error: "El correo y la contraseña son obligatorios"})       
    }

    const foundUser = await User.findOne({email})

    if (!foundUser) {
      return res.status(401).json({ error: "Credenciales invalidas" })
    }

    const passwordValidated = await bcryptjs.compare(password, foundUser.password)

    if (!passwordValidated) {
      return res.status(401).json({ error: "Credenciales invalidas" })
    }

    res.json({message: "Logueado"})
  }
  catch (error){
    if (error.name === "MongooseError") {
      return res.status(500).json({ error: HTTP_MESSAGES.mongooseError })
    }
    res.status(500).json({error: HTTP_MESSAGES.getErrorBooks})
  }  
}


const getUserById = async (req,res) => {
  try{
    const user = await User.findOne()
    res.json(user)
  }
  catch (error){
    if (error.name === "MongooseError") {
      return res.status(500).json({ error: HTTP_MESSAGES.mongooseError })
    }
    res.status(500).json({error: HTTP_MESSAGES.getErrorBooks})
  }  
}

export { getUsers, registerUsers, loginUser, getUserById }