
'use server';

import { 
  getMortgageOptimizationSuggestions, 
  type MortgageOptimizationSuggestionsInput,
  type MortgageOptimizationSuggestionsOutput 
} from '@/ai/flows/mortgage-optimization-suggestions';

export async function getSuggestionsAction(
  input: MortgageOptimizationSuggestionsInput
): Promise<MortgageOptimizationSuggestionsOutput> {
  try {
    const suggestions = await getMortgageOptimizationSuggestions(input);
    return suggestions;
  } catch (error) {
    console.error('AI suggestion generation failed:', error);
    throw new Error("Sorry, we couldn't generate optimization suggestions at this time. The AI service may be temporarily unavailable.");
  }
}
