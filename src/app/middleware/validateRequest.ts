import type { NextFunction, Request, Response } from "express";
import type z from "zod";
import { AppError } from "../utils/AppError";
import { catchAsync } from "../utils/catchAsync";

export const validateRequest = (zodSchema: z.ZodTypeAny) => {
	return catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
		const payload = req.body ?? {};
		const result = zodSchema.safeParse(payload);

		if (!result.success) {
			throw new AppError(400, result.error.issues[0]?.message || "Validation failed");
		}

		req.body = result.data;
		next();
	});
};
