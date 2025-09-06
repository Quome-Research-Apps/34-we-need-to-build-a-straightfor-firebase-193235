// This is a server-side file.
'use server';

/**
 * @fileOverview Provides suggestions for optimizing a mortgage based on initial calculations.
 *
 * - getMortgageOptimizationSuggestions - A function that generates mortgage optimization suggestions.
 * - MortgageOptimizationSuggestionsInput - The input type for the getMortgageOptimizationSuggestions function.
 * - MortgageOptimizationSuggestionsOutput - The return type for the getMortgageOptimizationSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MortgageOptimizationSuggestionsInputSchema = z.object({
  principal: z.number().describe('The principal amount of the mortgage.'),
  interestRate: z.number().describe('The annual interest rate (e.g., 0.05 for 5%).'),
  loanTermYears: z.number().describe('The loan term in years.'),
  monthlyPayment: z.number().describe('The calculated monthly payment amount.'),
});
export type MortgageOptimizationSuggestionsInput = z.infer<typeof MortgageOptimizationSuggestionsInputSchema>;

const MortgageOptimizationSuggestionsOutputSchema = z.object({
  suggestions: z.string().describe('Suggestions for optimizing the mortgage, such as increasing payment or decreasing loan duration.'),
});
export type MortgageOptimizationSuggestionsOutput = z.infer<typeof MortgageOptimizationSuggestionsOutputSchema>;

export async function getMortgageOptimizationSuggestions(
  input: MortgageOptimizationSuggestionsInput
): Promise<MortgageOptimizationSuggestionsOutput> {
  return mortgageOptimizationSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mortgageOptimizationSuggestionsPrompt',
  input: {
    schema: MortgageOptimizationSuggestionsInputSchema,
  },
  output: {
    schema: MortgageOptimizationSuggestionsOutputSchema,
  },
  prompt: `Given a mortgage with the following details, suggest options for optimizing the mortgage, such as increasing the monthly payment to decrease the loan duration, or decreasing the loan duration.

Principal Amount: {{principal}}
Interest Rate: {{interestRate}}
Loan Term (Years): {{loanTermYears}}
Monthly Payment: {{monthlyPayment}}

Provide specific suggestions, and explain the benefits of each. Focus on options that are realistic and achievable for the user.`, // Added null check
});

const mortgageOptimizationSuggestionsFlow = ai.defineFlow(
  {
    name: 'mortgageOptimizationSuggestionsFlow',
    inputSchema: MortgageOptimizationSuggestionsInputSchema,
    outputSchema: MortgageOptimizationSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
