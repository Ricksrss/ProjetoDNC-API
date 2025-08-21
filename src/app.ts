import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { usersRouter } from "./routes/users.routes";      // <- sem .js
import { errorHandler, notFound } from "./middlewares/errorHandler";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// (opcional) mensagem clara para JSON malformado
app.use((err: any, _req: any, res: any, next: any) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "JSON inválido no corpo da requisição" });
  }
  next(err);
});

app.use(morgan("dev"));

app.get("/health", (_req, res) => res.json({ ok: true, uptime: process.uptime() }));


app.use("/api/users", usersRouter);

app.use(notFound);
app.use(errorHandler);
