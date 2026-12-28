import type { Request, Response } from "express";
import httpStatus from "http-status";
import type { InquiryStatus } from "../../../generated/prisma/enums";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { InquiryService } from "./inquiry.service";

const createInquiry = catchAsync(async (req: Request, res: Response) => {
	const result = await InquiryService.createInquiry(req.body);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.CREATED,
		message: "Inquiry submitted successfully",
		data: result,
	});
});

const getAllInquiries = catchAsync(async (req: Request, res: Response) => {
	const status = req.query.status as InquiryStatus | undefined;
	const page = Number(req.query.page || 1);
	const limit = Number(req.query.limit || 10);
	const result = await InquiryService.getAllInquiries(status, page, limit);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Inquiries fetched successfully",
		data: result.data,
		meta: result.meta,
	});
});

const updateInquiry = catchAsync(async (req: Request, res: Response) => {
	const result = await InquiryService.updateInquiry(
		req.params.id as string,
		req.body,
	);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Inquiry updated successfully",
		data: result,
	});
});

export const InquiryController = {
	createInquiry,
	getAllInquiries,
	updateInquiry,
};
