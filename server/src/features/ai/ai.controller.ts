import { Request, Response } from "express";
import { aiRoleParamsSchema, classifySchema, summarizeSchema } from "./ai.schema.js";
import { AiService } from "./ai.service.js";
import { UnauthorizedError } from "../../shared/errors/unauthorized.error.js";

export class AiController {
  constructor(private readonly aiService: AiService) {}

  async summarize(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const input = summarizeSchema.parse(req.body);
    const result = await this.aiService.summarize(userId, input);

    res.status(200).json({ data: result });
  }

  async classify(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const input = classifySchema.parse(req.body);
    const result = await this.aiService.classify(userId, input);

    res.status(200).json({ data: result });
  }

  async getRole(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const input = aiRoleParamsSchema.parse(req.params);
    const result = await this.aiService.getRole(userId, input);

    res.status(200).json({ data: result });
  }
}
