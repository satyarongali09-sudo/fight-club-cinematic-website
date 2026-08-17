import { Router } from "express";
import { join } from "../controllers/joinController.js";

export const joinRouter = Router();
joinRouter.post("/join", join);
