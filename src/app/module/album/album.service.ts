import { prisma } from "../../lib/prisma";
import { invalidateCacheByPattern, redisClient } from "../../lib/redis";
import { AppError } from "../../utils/AppError";

const getAllAlbums = async () => {
	const cacheKey = "albums:list";
	if (redisClient.isReady) {
		const cached = await redisClient.get(cacheKey);
		if (cached) return JSON.parse(cached);
	}

	const data = await prisma.album.findMany({
		where: { isDeleted: false, isPublished: true },
		orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
		include: { _count: { select: { media: true } } },
	});

	if (redisClient.isReady) {
		await redisClient.set(cacheKey, JSON.stringify(data), { EX: 300 });
	}
	return data;
};

const getAlbumBySlug = async (slug: string) => {
	const album = await prisma.album.findFirst({
		where: { slug, isDeleted: false, isPublished: true },
		include: {
			media: {
				where: { hasConsent: true },
				orderBy: { createdAt: "desc" },
			},
		},
	});
	if (!album) throw new AppError(404, "Album not found");
	return album;
};

const createAlbum = async (payload: {
	title: string;
	slug: string;
	description?: string;
	coverUrl?: string;
	isPublished?: boolean;
	displayOrder?: number;
}) => {
	const created = await prisma.album.create({ data: payload });
	await invalidateCacheByPattern("albums:*");
	return created;
};

const updateAlbum = async (id: string, payload: Record<string, unknown>) => {
	const existing = await prisma.album.findUnique({
		where: { id, isDeleted: false },
	});
	if (!existing) throw new AppError(404, "Album not found");

	const updated = await prisma.album.update({ where: { id }, data: payload });
	await invalidateCacheByPattern("albums:*");
	return updated;
};

const deleteAlbum = async (id: string) => {
	const existing = await prisma.album.findUnique({
		where: { id, isDeleted: false },
	});
	if (!existing) throw new AppError(404, "Album not found");

	await prisma.album.update({
		where: { id },
		data: { isDeleted: true, deletedAt: new Date() },
	});
	await invalidateCacheByPattern("albums:*");
};

export const AlbumService = {
	getAllAlbums,
	getAlbumBySlug,
	createAlbum,
	updateAlbum,
	deleteAlbum,
};
