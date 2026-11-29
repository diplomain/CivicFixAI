import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import { persistImageBuffer, removeStoredImage } from "../config/cloudinary.js";

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  ward: u.ward,
  department: u.department,
  phone: u.phone,
  avatarUrl: u.avatarUrl || null,
  preferredLanguage: u.preferredLanguage || "en",
  createdAt: u.createdAt,
});

export async function listUsers(req, res, next) {
  try {
    const where = {};
    if (req.query.role) {
      where.role = req.query.role.toUpperCase();
    }
    if (req.query.ward) {
      where.ward = req.query.ward;
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        ward: true,
        department: true,
        phone: true,
        avatarUrl: true,
        createdAt: true,
        _count: { select: { issues: true, assignedIssues: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role, ward, department, phone, preferredLanguage } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (exists) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const assignedRole = role ? role.toUpperCase() : "USER";
    if (!["USER", "ENGINEER", "ADMIN"].includes(assignedRole)) {
      return res.status(400).json({ error: "Invalid role. Allowed roles: USER, ENGINEER, ADMIN" });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hash,
        role: assignedRole,
        ward: ward || null,
        department: department || null,
        phone: phone || null,
        preferredLanguage: preferredLanguage || "en",
      },
    });

    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    const { name, phone, ward, department, role, preferredLanguage } = req.body;

    if (req.user.role !== "ADMIN" && req.user.id !== id) {
      return res.status(403).json({ error: "You cannot update another user's profile" });
    }

    const data = {};
    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (trimmed.length < 2) {
        return res.status(400).json({ error: "Name must be at least 2 characters" });
      }
      data.name = trimmed;
    }
    if (phone !== undefined) data.phone = phone ? String(phone).trim() : null;
    if (ward !== undefined) data.ward = ward || null;
    if (department !== undefined) data.department = department || null;
    if (preferredLanguage !== undefined) data.preferredLanguage = preferredLanguage;

    if (role !== undefined) {
      if (req.user.role !== "ADMIN") {
        return res.status(403).json({ error: "Only admins can change user roles" });
      }
      const validRoles = ["USER", "ENGINEER", "ADMIN"];
      if (!validRoles.includes(role)) {
        return res.status(400).json({ error: "Invalid role. Allowed roles: USER, ENGINEER, ADMIN" });
      }
      data.role = role;
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        ward: true,
        department: true,
        phone: true,
        avatarUrl: true,
        preferredLanguage: true,
        createdAt: true,
      },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

/** POST /api/users/:id/avatar — upload profile picture */
export async function uploadAvatar(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    if (req.user.role !== "ADMIN" && req.user.id !== id) {
      return res.status(403).json({ error: "You cannot update another user's profile picture" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Select an image file (JPG, PNG, WEBP, GIF, max 5MB)" });
    }

    const existing = await prisma.user.findUnique({ where: { id }, select: { id: true, avatarUrl: true } });
    if (!existing) {
      return res.status(404).json({ error: "User not found" });
    }

    const stored = await persistImageBuffer({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      originalname: req.file.originalname,
      folder: "civicfix/avatars",
    });

    const user = await prisma.user.update({
      where: { id },
      data: { avatarUrl: stored.url },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        ward: true,
        department: true,
        phone: true,
        avatarUrl: true,
        preferredLanguage: true,
        createdAt: true,
      },
    });

    if (existing.avatarUrl && existing.avatarUrl.startsWith("/uploads/")) {
      await removeStoredImage({ url: existing.avatarUrl });
    }

    res.json({ user, avatarUrl: stored.url });
  } catch (err) {
    next(err);
  }
}
