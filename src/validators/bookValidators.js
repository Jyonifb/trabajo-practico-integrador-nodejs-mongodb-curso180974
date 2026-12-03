import z from "zod"

const bookSchema = z.object({
  title: z
    .string()
    .min(1, "El título no puede estar vacío")
    .max(200, "El título no puede superar los 200 caracteres"),

  author: z
    .string()
    .min(1, "El autor no puede estar vacío")
    .max(200, "El autor no puede superar los 200 caracteres"),
  
  year: z
    .coerce
    .number()
    .int("El año de estreno debe ser un número entero")
    .max(new Date().getFullYear() + 1, "El año de no puede ser mayor al año actual"),

  genre: z
    .string()
    .max(200, "El género no puede superar los 80 caracteres"),

})

export { bookSchema }
