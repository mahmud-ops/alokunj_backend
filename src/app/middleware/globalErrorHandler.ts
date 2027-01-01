import type { ErrorRequestHandler } from "express";
import httpStatus from "http-status";
import config from "../config";
import { AppError } from "../utils/AppError";

export const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
	let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
	let message = "Something went wrong!";

	if (err instanceof AppError) {
		statusCode = err.statusCode;
		message = err.message;
	} else if (err instanceof Error) {
		message = err.message;
	} else if (typeof err === "object" && err !== null) {
		const errObj = err as {
			message?: string;
			http_code?: number;
			statusCode?: number;
			error?: { message?: string; http_code?: number };
		};
		statusCode =
			errObj.statusCode ||
			errObj.http_code ||
			errObj.error?.http_code ||
			statusCode;
		message = errObj.message || errObj.error?.message || message;
	}

	res.status(statusCode).json({
		success: false,
		statusCode,
		message,
		stack: config.node_env === "development" ? err.stack : undefined,
	});
};
