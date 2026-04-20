import { adkRuntime } from "../../app/config/adk.js";
import { UsersService } from "../users/users.service.js";
import { summarizeNoteWorkflow } from "./adk/workflows/summarize-note.workflow.js";
import type { SummarizeInput } from "./ai.types.js";

export class AiService {
  constructor(private readonly usersService: UsersService) {}

  async summarize(userId: string, input: SummarizeInput) {
    return adkRuntime.run(
      summarizeNoteWorkflow,
      input,
      {
        userId,
        usersService: this.usersService
      }
    );
  }
}
