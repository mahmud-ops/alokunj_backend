import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import type { JwtPayload } from "jsonwebtoken";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { redisClient } from "../../lib/redis";
import { AppError } from "../../utils/AppError";
import { jwtUtils, type TJwtPayload } from "../../utils/jwt";

const register = async (payload: {
	name: string;
	email: string;
	password: string;
}) => {
	const existing = await prisma.user.findUnique({
		where: { email: payload.email },
	});
	if (existing) {
		throw new AppError(409, "Email already registered");
	}

	const hashedPassword = await bcrypt.hash(
		payload.password,
		config.bcrypt_salt_rounds,
	);

	const user = await prisma.user.create({
		data: {
			name: payload.name,
			email: payload.email,
			password: hashedPassword,
			role: "USER",
		},
		select: {
			id: true,
			name: true,
			email: true,
			role: true,
			emailVerified: true,
			createdAt: true,
		},
	});

	return user;
};

const login = async (payload: { email: string; password: string }) => {
	const user = await prisma.user.findUnique({
		where: { email: payload.email, isDeleted: false },
	});

	if (!user) {
		throw new AppError(401, "Invalid email or password");
	}
	if (user.status === "BLOCKED") {
		throw new AppError(403, "Your account is blocked");
	}

	const isMatch = await bcrypt.compare(payload.password, user.password);
	if (!isMatch) {
		throw new AppError(401, "Invalid email or password");
	}

	const jwtPayload: TJwtPayload = {
		userId: user.id,
		name: user.name,
		email: user.email,
		role: user.role,
	};

	const accessToken = jwtUtils.createToken(
		jwtPayload,
		config.jwt_access_secret,
		config.jwt_access_expires_in,
	);
	const refreshToken = jwtUtils.createToken(
		jwtPayload,
		config.jwt_refresh_secret,
		config.jwt_refresh_expires_in,
	);

	if (redisClient.isReady) {
		const tokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
		await redisClient.set(`refresh:${user.id}:${tokenHash}`, "1", {
			EX: 60 * 60 * 24 * 7,
		});
	}

	return {
		accessToken,
		refreshToken,
		user: {
			id: user.id,
			name: user.name,
			email: user.email,
			role: user.role,
			imageUrl: user.imageUrl,
		},
	};
};

const refresh = async (refreshToken: string) => {
	if (!refreshToken) {
		throw new AppError(401, "Refresh token is required");
	}

	const verified = jwtUtils.verifyToken(refreshToken, config.jwt_refresh_secret);
	if (!verified.success) {
		throw new AppError(401, verified.error);
	}

	const { userId } = verified.data as JwtPayload;
	const tokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

	if (redisClient.isReady) {
		const exists = await redisClient.get(`refresh:${userId}:${tokenHash}`);
		if (!exists) {
			throw new AppError(401, "Refresh token revoked or expired");
		}
		await redisClient.del(`refresh:${userId}:${tokenHash}`);
	}

	const user = await prisma.user.findUnique({
		where: { id: userId, isDeleted: false },
	});
	if (!user || user.status === "BLOCKED") {
		throw new AppError(401, "User unavailable");
	}

	const jwtPayload: TJwtPayload = {
		userId: user.id,
		name: user.name,
		email: user.email,
		role: user.role,
	};

	const newAccessToken = jwtUtils.createToken(
		jwtPayload,
		config.jwt_access_secret,
		config.jwt_access_expires_in,
	);
	const newRefreshToken = jwtUtils.createToken(
		jwtPayload,
		config.jwt_refresh_secret,
		config.jwt_refresh_expires_in,
	);

	if (redisClient.isReady) {
		const newHash = crypto
			.createHash("sha256")
			.update(newRefreshToken)
			.digest("hex");
		await redisClient.set(`refresh:${user.id}:${newHash}`, "1", {
			EX: 60 * 60 * 24 * 7,
		});
	}

	return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

const logout = async (userId?: string, refreshToken?: string) => {
	if (userId && refreshToken && redisClient.isReady) {
		const tokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
		await redisClient.del(`refresh:${userId}:${tokenHash}`);
	}
};

const getMe = async (userId: string) => {
	const user = await prisma.user.findUnique({
		where: { id: userId, isDeleted: false },
		select: {
			id: true,
			name: true,
			email: true,
			role: true,
			status: true,
			emailVerified: true,
			imageUrl: true,
			createdAt: true,
		},
	});
	if (!user) throw new AppError(404, "User not found");
	return user;
};

export const AuthService = {
	register,
	login,
	refresh,
	logout,
	getMe,
};
