import express from "express";
import cors from "cors";
import helmet from "helmet";
import healthRoutes from "./modules/health/health.routes.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL ?? "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({ name: "SkillSync API", version: "1.0.0" });
});

app.use("/api/v1/health", healthRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

export default app;
