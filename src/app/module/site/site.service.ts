import { prisma } from "../../lib/prisma";
import { invalidateCacheByPattern, redisClient } from "../../lib/redis";
import { AppError } from "../../utils/AppError";

const CACHE_KEY = "site:settings";

const getSiteSettings = async () => {
	if (redisClient.isReady) {
		const cached = await redisClient.get(CACHE_KEY);
		if (cached) return JSON.parse(cached);
	}

	const settings = await prisma.siteSettings.findFirst();
	if (!settings) throw new AppError(404, "Site settings not initialized");

	if (redisClient.isReady) {
		await redisClient.set(CACHE_KEY, JSON.stringify(settings), { EX: 300 });
	}
	return settings;
};

const updateSiteSettings = async (payload: Record<string, unknown>) => {
	const existing = await prisma.siteSettings.findFirst();
	if (!existing) throw new AppError(404, "Site settings not initialized");

	const updated = await prisma.siteSettings.update({
		where: { id: existing.id },
		data: payload,
	});
	await invalidateCacheByPattern("site:*");
	return updated;
};

export const SiteService = { getSiteSettings, updateSiteSettings };
