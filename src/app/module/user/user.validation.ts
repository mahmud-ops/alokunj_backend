import { z } from "zod";
import { Role, UserStatus } from "../../../generated/prisma/enums";

const createUserSchema = z.object({
	name: z.string().min(2),
	email: z.string().email(),
	password: z.string().min(6),
	role: z.nativeEnum(Role).optional(),
});

const updateUserSchema = z.object({
	name: z.string().min(2).optional(),
	role: z.nativeEnum(Role).optional(),
	status: z.nativeEnum(UserStatus).optional(),
	emailVerified: z.boolean().optional(),
});

export const UserValidation = {
	createUserSchema,
	updateUserSchema,
};
