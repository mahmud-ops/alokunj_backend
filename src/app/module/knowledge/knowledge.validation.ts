import { z } from "zod";
import { KnowledgeSourceType } from "../../../generated/prisma/enums";

const createKnowledgeSchema = z.object({
	title: z.string().min(2),
	content: z.string().min(5),
	sourceType: z.nativeEnum(KnowledgeSourceType).optional(),
	isActive: z.boolean().optional(),
});

const updateKnowledgeSchema = createKnowledgeSchema.partial();

const chatSchema = z.object({
	message: z.string().min(1, "Please enter a question"),
	history: z
		.array(
			z.object({
				role: z.enum(["user", "assistant"]),
				text: z.string(),
			}),
		)
		.max(10)
		.optional(),
});

export const KnowledgeValidation = {
	createKnowledgeSchema,
	updateKnowledgeSchema,
	chatSchema,
};
