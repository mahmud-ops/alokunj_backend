import { z } from "zod";
import { ProgramCategory } from "../../../generated/prisma/enums";

const createProgramSchema = z.object({
	title: z.string().min(2),
	slug: z.string().min(2),
	category: z.nativeEnum(ProgramCategory),
	shortDesc: z.string().min(5),
	description: z.string().min(10),
	ageGroup: z.string().optional(),
	sessionFormat: z.string().optional(),
	coverImageUrl: z.string().optional(),
	isPublished: z.boolean().optional(),
	displayOrder: z.number().int().optional(),
});

const updateProgramSchema = createProgramSchema.partial();

export const ProgramValidation = { createProgramSchema, updateProgramSchema };
