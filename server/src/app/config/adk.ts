export type AdkContext = {
  userId: string;
};

export type AdkWorkflow<TInput, TOutput, TExtra extends object = object> = (
  input: TInput,
  context: AdkContext & TExtra
) => Promise<TOutput>;

class AdkRuntime {
  run<TInput, TOutput, TExtra extends object = object>(
    workflow: AdkWorkflow<TInput, TOutput, TExtra>,
    input: TInput,
    context: AdkContext & TExtra
  ): Promise<TOutput> {
    return workflow(input, context);
  }
}

export const adkRuntime = new AdkRuntime();
