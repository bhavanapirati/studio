'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting alternative rooms
 * when the preferred room type is unavailable.
 *
 * - suggestAlternativeRooms - A function that suggests alternative rooms based on user preferences.
 * - SuggestAlternativeRoomsInput - The input type for the suggestAlternativeRooms function.
 * - SuggestAlternativeRoomsOutput - The return type for the suggestAlternativeRooms function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAlternativeRoomsInputSchema = z.object({
  preferredRoomType: z.string().describe('The type of room the user prefers (e.g., "Deluxe Suite").'),
  checkInDate: z.string().describe('The check-in date for the reservation (YYYY-MM-DD).'),
  checkOutDate: z.string().describe('The check-out date for the reservation (YYYY-MM-DD).'),
  budget: z.number().describe('The maximum budget the user is willing to spend.'),
  levelOfService: z.string().describe('Level of service the user wants'),
});
export type SuggestAlternativeRoomsInput = z.infer<typeof SuggestAlternativeRoomsInputSchema>;

const SuggestAlternativeRoomsOutputSchema = z.object({
  alternativeRooms: z.array(
    z.object({
      roomType: z.string().describe('The type of the alternative room.'),
      price: z.number().describe('The price of the alternative room for the given dates.'),
      description: z.string().describe('A description of the alternative room and its amenities.'),
      suitabilityScore: z.number().describe('A score indicating how well the alternative room matches the user\'s preferences (0-1).'),
    })
  ).describe('A list of alternative rooms that are available and match the user\'s preferences.'),
});
export type SuggestAlternativeRoomsOutput = z.infer<typeof SuggestAlternativeRoomsOutputSchema>;

export async function suggestAlternativeRooms(input: SuggestAlternativeRoomsInput): Promise<SuggestAlternativeRoomsOutput> {
  return suggestAlternativeRoomsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAlternativeRoomsPrompt',
  input: {schema: SuggestAlternativeRoomsInputSchema},
  output: {schema: SuggestAlternativeRoomsOutputSchema},
  prompt: `You are a hotel concierge expert, skilled at finding suitable alternatives for guests when their preferred room type is unavailable.

A guest is looking for a room but their preferred room type is unavailable. Suggest alternative rooms based on the following criteria:

Preferred Room Type: {{{preferredRoomType}}}
Check-in Date: {{{checkInDate}}}
Check-out Date: {{{checkOutDate}}}
Budget: {{{budget}}}
Level of Service: {{{levelOfService}}}

Consider the price, amenities, and overall guest experience when suggesting alternatives. Provide a suitability score (0-1) for each suggestion, indicating how well it matches the guest's preferences.  A score of 1 indicates a perfect match.

Format your response as a JSON object with an array of alternative rooms. Each room should include the roomType, price, description, and suitabilityScore.
`,
});

const suggestAlternativeRoomsFlow = ai.defineFlow(
  {
    name: 'suggestAlternativeRoomsFlow',
    inputSchema: SuggestAlternativeRoomsInputSchema,
    outputSchema: SuggestAlternativeRoomsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
