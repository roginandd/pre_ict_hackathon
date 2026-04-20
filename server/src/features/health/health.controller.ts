import { Request, Response } from "express";

export class HealthController {
  getHealth(_req: Request, res: Response) {
    res.status(200).json({
      data: {
        ok: true,
        service: "pre_ict_hackathon-api",
        timestamp: new Date().toISOString()
      }
    });
  }
}
