'use server';
/**
 * @fileOverview An AI agent for providing context-aware code completion suggestions.
 *
 * - aiCodeCompletion - A function that handles the code completion process.
 * - AiCodeCompletionInput - The input type for the aiCodeCompletion function.
 * - AiCodeCompletionOutput - The return type for the aiCodeCompletion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiCodeCompletionInputSchema = z.object({
  currentCode: z.string().describe('The full code content in the editor.'),
  cursorPosition: z.number().describe('The character index where the cursor is located, indicating where completion is needed.'),
  language: z.string().describe('The programming language of the code (e.g., "java", "kotlin", "typescript").'),
});
export type AiCodeCompletionInput = z.infer<typeof AiCodeCompletionInputSchema>;

const AiCodeCompletionOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of suggested code snippets.'),
  explanation: z.string().describe('A brief explanation of the provided suggestions.'),
});
export type AiCodeCompletionOutput = z.infer<typeof AiCodeCompletionOutputSchema>;

export async function aiCodeCompletion(input: AiCodeCompletionInput): Promise<AiCodeCompletionOutput> {
  return aiCodeCompletionFlow(input);
}

const aiCodeCompletionPrompt = ai.definePrompt({
  name: 'aiCodeCompletionPrompt',
  input: { schema: AiCodeCompletionInputSchema },
  output: { schema: AiCodeCompletionOutputSchema },
  prompt: `You are an intelligent code completion assistant. Your task is to provide context-aware code completion suggestions for the user's code.

The user is currently editing a {{language}} file.
Current code:
\`\`\`{{language}}
{{{currentCode}}}
\`\`\`
The cursor is at character position {{cursorPosition}} within the 'currentCode' string. This is the point where the user is requesting completion.

Analyze the code, considering the context up to the cursor position. Provide up to 3 relevant code completion suggestions that would logically follow at the cursor's location. For each suggestion, provide the exact code snippet that would complete the line or statement, without repeating the already typed characters leading up to the cursor. Also, provide a brief explanation for why each suggestion is relevant and how it fits the context.

Output should be a JSON object with a 'suggestions' array (each element is a string representing a code snippet) and an 'explanation' string. Ensure the suggestions are concise and directly completable at the cursor position.`,
});

const aiCodeCompletionFlow = ai.defineFlow(
  {
    name: 'aiCodeCompletionFlow',
    inputSchema: AiCodeCompletionInputSchema,
    outputSchema: AiCodeCompletionOutputSchema,
  },
  async (input) => {
    const { output } = await aiCodeCompletionPrompt(input);
    return output!;
  },
);
