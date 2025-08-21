import { z } from "zod";

export const createUserSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum([ "ADMIN", "STAFF"]).optional(),
    departament: z.string().optional(),
    phone: z.string().optional(),
    birthDate: z.string().datetime().optional(),
    active: z.boolean().optional()

});

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["ADMIN", "STAFF"]).optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  birthDate: z.string().datetime().optional(),
  active: z.boolean().optional()
}).refine(d => Object.keys(d).length > 0, { message: "Nada para atualizar" });