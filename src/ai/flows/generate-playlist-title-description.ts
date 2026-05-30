'use server';
/**
 * @fileOverview A Genkit flow for generating creative playlist titles and descriptions based on track metadata.
 *
 * - generatePlaylistTitleDescription - A function that handles the playlist title and description generation process.
 * - GeneratePlaylistTitleDescriptionInput - The input type for the generatePlaylistTitleDescription function.
 * - GeneratePlaylistTitleDescriptionOutput - The return type for the generatePlaylistTitleDescription function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GeneratePlaylistTitleDescriptionInputSchema = z.object({
  tracks: z.array(
    z.object({
      title: z.string().describe('The title of the track.'),
      artist: z.string().describe('The artist of the track.'),
      album: z.string().optional().describe('The album the track belongs to.'),
      genre: z.string().optional().describe('The genre of the track.'),
    })
  ).describe('An array of track objects, each containing metadata like title, artist, album, and genre.'),
});
export type GeneratePlaylistTitleDescriptionInput = z.infer<typeof GeneratePlaylistTitleDescriptionInputSchema>;

const GeneratePlaylistTitleDescriptionOutputSchema = z.object({
  title: z.string().describe('A creative and thematic title for the playlist.'),
  description: z.string().describe('A descriptive summary of the playlist, reflecting its mood or genre.'),
});
export type GeneratePlaylistTitleDescriptionOutput = z.infer<typeof GeneratePlaylistTitleDescriptionOutputSchema>;

export async function generatePlaylistTitleDescription(
  input: GeneratePlaylistTitleDescriptionInput
): Promise<GeneratePlaylistTitleDescriptionOutput> {
  return generatePlaylistTitleDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePlaylistTitleDescriptionPrompt',
  input: { schema: GeneratePlaylistTitleDescriptionInputSchema },
  output: { schema: GeneratePlaylistTitleDescriptionOutputSchema },
  prompt: `You are an AI assistant specialized in generating creative and thematic titles and descriptions for music playlists.

Based on the following list of tracks, suggest a compelling title and a concise description that captures the mood, genre, or common themes of the playlist.

Tracks:
{{#each tracks}}
- Title: {{{this.title}}}, Artist: {{{this.artist}}}{{#if this.album}}, Album: {{{this.album}}}{{/if}}{{#if this.genre}}, Genre: {{{this.genre}}}{{/if}}
{{/each}}

Provide a creative title and a description that is appealing and accurately reflects the playlist's content. Make sure the output is a JSON object with 'title' and 'description' keys.`,
});

const generatePlaylistTitleDescriptionFlow = ai.defineFlow(
  {
    name: 'generatePlaylistTitleDescriptionFlow',
    inputSchema: GeneratePlaylistTitleDescriptionInputSchema,
    outputSchema: GeneratePlaylistTitleDescriptionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
