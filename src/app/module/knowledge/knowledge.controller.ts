import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { KnowledgeService } from "./knowledge.service";

const listKnowledge = catchAsync(async (_req: Request, res: Response) => {
	const result = await KnowledgeService.listKnowledge();
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Knowledge entries fetched successfully",
		data: result,
	});
});

const createKnowledge = catchAsync(async (req: Request, res: Response) => {
	const result = await KnowledgeService.createKnowledge(req.body);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.CREATED,
		message: "Knowledge entry created successfully",
		data: result,
	});
});

const updateKnowledge = catchAsync(async (req: Request, res: Response) => {
	const result = await KnowledgeService.updateKnowledge(
		req.params.id as string,
		req.body,
	);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Knowledge entry updated successfully",
		data: result,
	});
});

const deleteKnowledge = catchAsync(async (req: Request, res: Response) => {
	await KnowledgeService.deleteKnowledge(req.params.id as string);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Knowledge entry deleted successfully",
		data: null,
	});
});

const chat = catchAsync(async (req: Request, res: Response) => {
	const result = await KnowledgeService.chatWithRag(
		req.body.message,
		req.body.history,
	);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Chat response generated successfully",
		data: result,
	});
});

export const KnowledgeController = {
	listKnowledge,
	createKnowledge,
	updateKnowledge,
	deleteKnowledge,
	chat,
};
