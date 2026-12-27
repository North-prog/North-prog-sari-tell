import dotenv from "dotenv";
dotenv.config({ path: "../../.env" });

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { hash } from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const phone = process.env.ADMIN_PHONE?.trim() || null;

if (!connectionString) throw new Error("DATABASE_URL is required");
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error("ADMIN_EMAIL must be a valid email address");
}
if (!password || password.length < 14) {
  throw new Error("ADMIN_PASSWORD must contain at least 14 characters");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const permissionKeys = [
  "catalog:read", "catalog:write",
  "orders:read", "orders:write",
  "inventory:read", "inventory:write",
  "customers:read", "customers:write",
  "settings:manage"
];

try {
  const passwordHash = await hash(password, 12);
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { email },
      create: { email, phone, passwordHash, isActive: true },
      update: { passwordHash, isActive: true, ...(phone ? { phone } : {}) }
    });

    const categories = [
      ["smart-watch", "ساعت هوشمند"], ["audio-video", "صوتی و تصویری"],
      ["charger-powerbank", "شارژر و پاوربانک"], ["mobile-accessories", "لوازم جانبی موبایل"],
      ["smart-home", "خانه هوشمند"], ["computer-laptop", "کامپیوتر و لپ‌تاپ"], ["special-gadgets", "گجت‌های خاص"]
    ];
    for (const [index, [slug, name]] of categories.entries()) {
      await tx.category.upsert({ where: { slug }, create: { slug, name, sortOrder: index }, update: {} });
    }

    const role = await tx.role.upsert({
      where: { key: "super_admin" },
      create: { key: "super_admin", name: "Super Administrator", description: "Full administrative access" },
      update: { name: "Super Administrator", description: "Full administrative access" }
    });

    for (const key of permissionKeys) {
      const permission = await tx.permission.upsert({
        where: { key },
        create: { key, description: `Permission: ${key}` },
        update: {}
      });
      await tx.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        create: { roleId: role.id, permissionId: permission.id },
        update: {}
      });
    }

    await tx.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      create: { userId: user.id, roleId: role.id },
      update: {}
    });
  });
  process.stdout.write(`Administrator provisioned: ${email}\n`);
} finally {
  await prisma.$disconnect();
}
