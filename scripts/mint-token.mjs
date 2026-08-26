import { SignJWT } from "jose";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const email = process.argv[2] || "testbuyer@example.com";
const user = await db.user.findUniqueOrThrow({ where: { email } });
const token = await new SignJWT({ userId: user.id, role: user.role })
  .setProtectedHeader({ alg: "HS256" })
  .setIssuedAt()
  .setExpirationTime("7d")
  .sign(new TextEncoder().encode(process.env.AUTH_SECRET));
console.log(JSON.stringify({ id: user.id, role: user.role, token }));
await db.$disconnect();
