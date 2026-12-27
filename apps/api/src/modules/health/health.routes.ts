import { Router } from "express";
import { prisma } from "../../config/prisma.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      success: true,
      message: "SkillSync API is running",
      database: "connected",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return res.status(503).json({
      success: false,
      message: "Database connection unavailable"
    });
  }
});

export default router;
