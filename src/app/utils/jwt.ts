import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import type { Role } from "../../generated/prisma/enums";

export type TJwtPayload = {
	userId: string;
	name: string;
	email: string;
	role: Role;
};

const createToken = (
	payload: TJwtPayload,
	secret: string,
	expiresIn: string,
): string => {
	return jwt.sign(payload, secret, {
		expiresIn: expiresIn as SignOptions["expiresIn"],
	});
};

const verifyToken = (
	token: string,
	secret: string,
): { success: true; data: JwtPayload } | { success: false; error: string } => {
	try {
		const decoded = jwt.verify(token, secret) as JwtPayload;
		return { success: true, data: decoded };
	} catch (error) {
		return {
			success: false,
			error: (error as Error).message || "Invalid or expired token",
		};
	}
};

export const jwtUtils = {
	createToken,
	verifyToken,
};
