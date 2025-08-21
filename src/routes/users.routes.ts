import { Router } from "express";
import { createUser, deleteUser, getUserById, listUsers, updateUser} from "../controllers/users.controller"


export const usersRouter = Router();
usersRouter.post("/",createUser);
usersRouter.get("/",listUsers);
usersRouter.get("/:id", getUserById);
usersRouter.put("/:id", updateUser);
usersRouter.delete("/:id", deleteUser);