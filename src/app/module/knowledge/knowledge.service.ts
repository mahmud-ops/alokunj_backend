import type { KnowledgeSourceType } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import {
	generateChatReply,
	generateEmbedding,
	toPgVectorLiteral,
} from "../../lib/rag";
import { AppError } from "../../utils/AppError";

const listKnowledge = async () => {
	return prisma.knowledgeChunk.findMany({
		orderBy: { createdAt: "desc" },
		select: {
			id: true,
			title: true,
			content: true,
			sourceType: true,
			sourceId: true,
			isActive: true,
			createdAt: true,
			updatedAt: true,
		},
	});
};

const createKnowledge = async (payload: {
	title: string;
	content: string;
	sourceType?: KnowledgeSourceType;
	isActive?: boolean;
}) => {
	const embedding = await generateEmbedding(
		`${payload.title}\n${payload.content}`,
	);
	const vectorLiteral = toPgVectorLiteral(embedding);

	const created = await prisma.knowledgeChunk.create({
		data: {
			title: payload.title,
			content: payload.content,
			sourceType: payload.sourceType ?? "FAQ",
			isActive: payload.isActive ?? true,
		},
	});

	await prisma.$executeRawUnsafe(
		`UPDATE knowledge_chunks SET embedding = $1::vector WHERE id = $2`,
		vectorLiteral,
		created.id,
	);

	return created;
};

const updateKnowledge = async (
	id: string,
	payload: {
		title?: string;
		content?: string;
		sourceType?: KnowledgeSourceType;
		isActive?: boolean;
	},
) => {
	const existing = await prisma.knowledgeChunk.findUnique({ where: { id } });
	if (!existing) throw new AppError(404, "Knowledge entry not found");

	const updated = await prisma.knowledgeChunk.update({
		where: { id },
		data: payload,
	});

	if (payload.title !== undefined || payload.content !== undefined) {
		const embedding = await generateEmbedding(
			`${updated.title}\n${updated.content}`,
		);
		const vectorLiteral = toPgVectorLiteral(embedding);
		await prisma.$executeRawUnsafe(
			`UPDATE knowledge_chunks SET embedding = $1::vector WHERE id = $2`,
			vectorLiteral,
			updated.id,
		);
	}

	return updated;
};

const deleteKnowledge = async (id: string) => {
	const existing = await prisma.knowledgeChunk.findUnique({ where: { id } });
	if (!existing) throw new AppError(404, "Knowledge entry not found");
	await prisma.knowledgeChunk.delete({ where: { id } });
};

const chatWithRag = async (question: string) => {
	const queryEmbedding = await generateEmbedding(question);
	const vectorLiteral = toPgVectorLiteral(queryEmbedding);

	const matches = await prisma.$queryRawUnsafe<
		Array<{ id: string; title: string; content: string; distance: number }>
	>(
		`SELECT id, title, content, (embedding <=> $1::vector) AS distance
		 FROM knowledge_chunks
		 WHERE "isActive" = true AND embedding IS NOT NULL
		 ORDER BY embedding <=> $1::vector
		 LIMIT 4`,
		vectorLiteral,
	);

	const reply = await generateChatReply(question, matches);
	return {
		reply,
		sources: matches.map((m) => ({ id: m.id, title: m.title })),
	};
};

export const KnowledgeService = {
	listKnowledge,
	createKnowledge,
	updateKnowledge,
	deleteKnowledge,
	chatWithRag,
};
