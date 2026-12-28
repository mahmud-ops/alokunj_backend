import type { Request, Response } from "express";
import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { MediaService } from "./media.service";

const uploadFile = catchAsync(async (req: Request, res: Response) => {
	if (!req.file) {
		throw new AppError(400, "No file uploaded");
	}

	const result = await MediaService.uploadFile(req.file, req.user!.userId, {
		albumId: req.body.albumId,
		caption: req.body.caption,
		hasConsent: req.body.hasConsent === "true" || req.body.hasConsent === true,
	});

	sendResponse(res, {
		success: true,
		statusCode: httpStatus.CREATED,
		message: "Media uploaded successfully",
		data: result,
	});
});

const deleteMedia = catchAsync(async (req: Request, res: Response) => {
	await MediaService.deleteMedia(req.params.id as string);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Media deleted successfully",
		data: null,
	});
});

export const MediaController = { uploadFile, deleteMedia };
