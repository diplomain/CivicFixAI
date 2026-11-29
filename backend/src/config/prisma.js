import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__civicfixPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__civicfixPrisma = prisma;
}

export default prisma;

export const CATEGORIES = [
  "ROAD",
  "STREET_LIGHT",
  "WATER",
  "DRAINAGE",
  "SANITATION",
  "PUBLIC_PROPERTY",
  "TRAFFIC",
  "ELECTRICITY",
  "PARK",
  "GAS",
  "OTHER",
];

export const STATUSES = [
  "PENDING_APPROVAL",
  "OPEN",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
  "CLOSED",
];

export const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export const WARDS = [
  "Ward 1",
  "Ward 2",
  "Ward 3",
  "Ward 4",
  "Ward 5",
];
