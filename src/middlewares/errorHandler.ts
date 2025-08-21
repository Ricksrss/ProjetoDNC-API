import { Request, Response, NextFunction } from "express";

export function notFound(_req: Request, res: Response){
    res.status(404).json({ error: "Rota não encontrada"});
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction){
  if (err?.status && err?.message) return res.status(err.status).json({ error: err.message});
  res.status(500).json({ error: "Erro interno do servidor"});
} 