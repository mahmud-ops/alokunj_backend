import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { SiteService } from "./site.service";

const getSiteSettings = catchAsync(async (_req: Request, res: Response) => {
	const result = await SiteService.getSiteSettings();
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Site settings fetched successfully",
		data: result,
	});
});

const updateSiteSettings = catchAsync(async (req: Request, res: Response) => {
	const result = await SiteService.updateSiteSettings(req.body);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Site settings updated successfully",
		data: result,
	});
});

export const SiteController = { getSiteSettings, updateSiteSettings };
