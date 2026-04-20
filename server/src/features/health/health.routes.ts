import { Router } from "express";
import { HealthController } from "./health.controller.js";

export const createHealthRouter = () => {
  const router = Router();
  const controller = new HealthController();

  router.get("/", (req, res) => controller.getHealth(req, res));

  return router;
};
