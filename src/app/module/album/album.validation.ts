import { z } from "zod";

const createAlbumSchema = z.object({
	title: z.string().min(2),
	slug: z.string().min(2),
	description: z.string().optional(),
	coverUrl: z.string().optional(),
	isPublished: z.boolean().optional(),
	displayOrder: z.number().int().optional(),
});

const updateAlbumSchema = createAlbumSchema.partial();

export const AlbumValidation = { createAlbumSchema, updateAlbumSchema };
