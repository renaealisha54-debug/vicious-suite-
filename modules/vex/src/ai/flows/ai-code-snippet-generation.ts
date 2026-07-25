'use server';
/**
 * @fileOverview A Genkit flow for generating code snippets based on a natural language description.
 *
 * - aiCodeSnippetGeneration - A function that handles the AI code snippet generation process.
 * - AiCodeSnippetGenerationInput - The input type for the aiCodeSnippetGeneration function.
 * - AiCodeSnippetGenerationOutput - The return type for the aiCodeSnippetGeneration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiCodeSnippetGenerationInputSchema = z.object({
  language: z
    .string()
    .describe(
      'The programming language for the code snippet (e.g., "Python", "Java", "JavaScript", "Kotlin", "TypeScript", "C++").'
    ),
  description: z
    .string()
    .describe(
      'A natural language description of the desired code snippet (e.g., "a function to calculate the factorial of a number", "a class representing a user with name and email properties").'
    ),
});
export type AiCodeSnippetGenerationInput = z.infer<
  typeof AiCodeSnippetGenerationInputSchema
>;

const AiCodeSnippetGenerationOutputSchema = z.object({
  codeSnippet: z
    .string()
    .describe(
      'The generated code snippet in the specified programming language, formatted within a markdown code block.'
    ),
});
export type AiCodeSnippetGenerationOutput = z.infer<
  typeof AiCodeSnippetGenerationOutputSchema
>;

export async function aiCodeSnippetGeneration(
  input: AiCodeSnippetGenerationInput
): Promise<AiCodeSnippetGenerationOutput> {
  return aiCodeSnippetGenerationFlow(input);
}

const aiCodeSnippetGenerationPrompt = ai.definePrompt({
  name: 'aiCodeSnippetGenerationPrompt',
  input: {schema: AiCodeSnippetGenerationInputSchema},
  output: {schema: AiCodeSnippetGenerationOutputSchema},
  prompt: `You are an expert software developer capable of generating precise code snippets in various programming languages.

Generate a code snippet in the {{language}} programming language based on the following description:

Description: {{{description}}}

Ensure the output is enclosed in a markdown code block, like this:

\`\`\`{{language_lowercase}}
// code here
\`\`\`
`,
});

const aiCodeSnippetGenerationFlow = ai.defineFlow(
  {
    name: 'aiCodeSnippetGenerationFlow',
    inputSchema: AiCodeSnippetGenerationInputSchema,
    outputSchema: AiCodeSnippetGenerationOutputSchema,
  },
  async (input) => {
    const {output} = await aiCodeSnippetGenerationPrompt({
      ...input,
      language_lowercase: input.language.toLowerCase(),
    });
    return output!;
  }
);
