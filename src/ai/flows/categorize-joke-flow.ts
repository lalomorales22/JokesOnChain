'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const JokeCategories = ["One-liner", "Pun", "Observational", "Story", "Dark Humor", "Absurdist", "Dad Joke", "Tech Humor", "Unknown"] as const;

const JokeCategorySchema = z.enum(JokeCategories);
export type JokeCategory = z.infer<typeof JokeCategorySchema>;

const CategorizeJokeOutputSchema = z.object({
  category: JokeCategorySchema.describe("The most fitting category for the joke."),
});

const categorizeJokeFlow = ai.defineFlow(
  {
    name: 'categorizeJokeFlow',
    inputSchema: z.string(),
    outputSchema: CategorizeJokeOutputSchema,
  },
  async (joke) => {
    const { output } = await ai.generate({
      prompt: `Analyze the following joke and classify it into one of the following categories: ${JokeCategories.join(', ')}. Only respond with the category. Joke: "${joke}"`,
      output: {
        schema: CategorizeJokeOutputSchema,
        format: 'json',
      },
      config: {
        temperature: 0,
      }
    });

    return output!;
  }
);

export async function categorizeJoke(joke: string): Promise<JokeCategory> {
  const result = await categorizeJokeFlow(joke);
  return result.category;
}
