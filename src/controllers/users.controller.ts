import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { createUserSchema, updateUserSchema } from "../schemas/usersSchemas";

function parseId(req: Request) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) { const e:any = new Error("ID inválido"); e.status = 400; throw e; }
  return id;
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createUserSchema.parse(req.body);
    const hashed = await bcrypt.hash(parsed.password, 10);
    const user = await prisma.user.create({
      data: {
        name: parsed.name, email: parsed.email, password: hashed,
        role: parsed.role ?? "STAFF", department: parsed.department,
        phone: parsed.phone, birthDate: parsed.birthDate ? new Date(parsed.birthDate) : undefined,
        active: parsed.active ?? true
      },
      select: { id: true, name: true, email: true, role: true, department: true, phone: true, birthDate: true, active: true, createdAt: true, updatedAt: true }
    });
    res.status(201).json({ data: user });
  } catch (err: any) {
    if (err?.code === "P2002") return res.status(409).json({ error: "E-mail já cadastrado" });
    if (err?.name === "ZodError") return res.status(400).json({ error: "Validação falhou", details: err.issues });
    next(err);
  }
}

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const toPosInt = (v: unknown, d: number, m?: number) => {
      const n = Number(v); if (!Number.isFinite(n) || n < 1) return d;
      const i = Math.floor(n); return typeof m === "number" ? Math.min(i, m) : i;
    };
    const page = toPosInt(req.query.page, 1);
    const perPage = toPosInt(req.query.perPage, 10, 100);
    const q = (typeof req.query.q === "string" ? req.query.q : "").trim() || undefined;
    const roleParam = typeof req.query.role === "string" ? req.query.role.toUpperCase() : undefined;
    const role = roleParam === "ADMIN" || roleParam === "STAFF" ? roleParam as any : undefined;
    let active: boolean | undefined;
    if (typeof req.query.active === "string") active = req.query.active === "true" ? true : req.query.active === "false" ? false : undefined;

    const where: any = {};
    if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }];
    if (role) where.role = role;
    if (typeof active === "boolean") where.active = active;

    const [items, total] = await Promise.all([
      prisma.user.findMany({ where, orderBy: { id: "desc" }, skip: (page - 1) * perPage, take: perPage,
        select: { id: true, name: true, email: true, role: true, department: true, phone: true, birthDate: true, active: true, createdAt: true, updatedAt: true } }),
      prisma.user.count({ where })
    ]);

    res.json({ data: items, meta: { page, perPage, total, totalPages: Math.ceil(total / perPage) } });
  } catch (err) { next(err); }
}

export async function getUserById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseId(req);
    const user = await prisma.user.findUnique({ where: { id },
      select: { id: true, name: true, email: true, role: true, department: true, phone: true, birthDate: true, active: true, createdAt: true, updatedAt: true }});
    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
    res.json({ data: user });
  } catch (err) { next(err); }
}

export async function updateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseId(req);
    const parsed = updateUserSchema.parse(req.body);
    const data: any = { ...parsed };
    if (parsed.birthDate) data.birthDate = new Date(parsed.birthDate);
    if (parsed.password) data.password = await bcrypt.hash(parsed.password, 10);
    const user = await prisma.user.update({ where: { id }, data,
      select: { id: true, name: true, email: true, role: true, department: true, phone: true, birthDate: true, active: true, createdAt: true, updatedAt: true }});
    res.json({ data: user });
  } catch (err: any) {
    if (err?.code === "P2002") return res.status(409).json({ error: "E-mail já cadastrado" });
    if (err?.code === "P2025") return res.status(404).json({ error: "Usuário não encontrado" });
    if (err?.name === "ZodError") return res.status(400).json({ error: "Validação falhou", details: err.issues });
    next(err);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseId(req);
    await prisma.user.delete({ where: { id } });
    res.status(204).send();
  } catch (err: any) {
    if (err?.code === "P2025") return res.status(404).json({ error: "Usuário não encontrado" });
    next(err);
  }
}
