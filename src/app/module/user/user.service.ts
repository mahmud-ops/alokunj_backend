import bcrypt from "bcryptjs";
import config from "../../config";
import type { Role, UserStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

const getAllUsers = async (page = 1, limit = 10) => {
	const skip = (page - 1) * limit;
	const [data, total] = await Promise.all([
		prisma.user.findMany({
			where: { isDeleted: false },
			skip,
			take: limit,
			orderBy: { createdAt: "desc" },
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
		}),
		prisma.user.count({ where: { isDeleted: false } }),
	]);

	return {
		data,
		meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
	};
};

const getUserById = async (id: string) => {
	const user = await prisma.user.findUnique({
		where: { id, isDeleted: false },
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

const createUser = async (payload: {
	name: string;
	email: string;
	password: string;
	role?: Role;
}) => {
	const existing = await prisma.user.findUnique({
		where: { email: payload.email },
	});
	if (existing) throw new AppError(409, "Email already exists");

	const hashedPassword = await bcrypt.hash(
		payload.password,
		config.bcrypt_salt_rounds,
	);

	return prisma.user.create({
		data: {
			name: payload.name,
			email: payload.email,
			password: hashedPassword,
			role: payload.role ?? "USER",
			emailVerified: true,
		},
		select: {
			id: true,
			name: true,
			email: true,
			role: true,
			status: true,
			createdAt: true,
		},
	});
};

const updateUser = async (
	id: string,
	payload: {
		name?: string;
		role?: Role;
		status?: UserStatus;
		emailVerified?: boolean;
	},
) => {
	await getUserById(id);
	return prisma.user.update({
		where: { id },
		data: payload,
		select: {
			id: true,
			name: true,
			email: true,
			role: true,
			status: true,
			emailVerified: true,
			updatedAt: true,
		},
	});
};

const deleteUser = async (id: string) => {
	await getUserById(id);
	await prisma.user.update({
		where: { id },
		data: { isDeleted: true, deletedAt: new Date(), status: "DELETED" },
	});
};

export const UserService = {
	getAllUsers,
	getUserById,
	createUser,
	updateUser,
	deleteUser,
};
