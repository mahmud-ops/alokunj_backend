import { createClient } from "redis";
import config from "../config";

export const redisClient = createClient({
	username: config.redis_user,
	password: config.redis_password || undefined,
	socket: {
		host: config.redis_host,
		port: config.redis_port,
	},
});

redisClient.on("error", (err) => {
	console.error("Redis Client Error:", err);
});

export const invalidateCacheByPattern = async (pattern: string) => {
	if (!redisClient.isReady) return;
	for await (const key of redisClient.scanIterator({ MATCH: pattern })) {
		await redisClient.del(key);
	}
};
