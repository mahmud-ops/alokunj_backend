import type { ProgramCategory } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { invalidateCacheByPattern, redisClient } from "../../lib/redis";
import { AppError } from "../../utils/AppError";

const getAllPrograms = async (category?: ProgramCategory) => {
	const cacheKey = `programs:list:${category || "all"}`;
	if (redisClient.isReady) {
		const cached = await redisClient.get(cacheKey);
		if (cached) return JSON.parse(cached);
	}

	const data = await prisma.program.findMany({
		where: {
			isDeleted: false,
			isPublished: true,
			...(category ? { category } : {}),
		},
		orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
	});

	if (redisClient.isReady) {
		await redisClient.set(cacheKey, JSON.stringify(data), { EX: 300 });
	}
	return data;
};

const getProgramBySlug = async (slug: string) => {
	const program = await prisma.program.findFirst({
		where: { slug, isDeleted: false, isPublished: true },
	});
	if (!program) throw new AppError(404, "Program not found");
	return program;
};

const createProgram = async (payload: {
	title: string;
	slug: string;
	category: ProgramCategory;
	shortDesc: string;
	description: string;
	ageGroup?: string;
	sessionFormat?: string;
	coverImageUrl?: string;
	isPublished?: boolean;
	displayOrder?: number;
}) => {
	const created = await prisma.program.create({ data: payload });
	await invalidateCacheByPattern("programs:*");
	return created;
};

const updateProgram = async (id: string, payload: Record<string, unknown>) => {
	const existing = await prisma.program.findUnique({
		where: { id, isDeleted: false },
	});
	if (!existing) throw new AppError(404, "Program not found");

	const updated = await prisma.program.update({ where: { id }, data: payload });
	await invalidateCacheByPattern("programs:*");
	return updated;
};

const deleteProgram = async (id: string) => {
	const existing = await prisma.program.findUnique({
		where: { id, isDeleted: false },
	});
	if (!existing) throw new AppError(404, "Program not found");

	await prisma.program.update({
		where: { id },
		data: { isDeleted: true, deletedAt: new Date() },
	});
	await invalidateCacheByPattern("programs:*");
};

export const ProgramService = {
	getAllPrograms,
	getProgramBySlug,
	createProgram,
	updateProgram,
	deleteProgram,
};
