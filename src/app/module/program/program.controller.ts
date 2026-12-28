import type { Request, Response } from "express";
import httpStatus from "http-status";
import type { ProgramCategory } from "../../../generated/prisma/enums";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { ProgramService } from "./program.service";

const getAllPrograms = catchAsync(async (req: Request, res: Response) => {
	const category = req.query.category as ProgramCategory | undefined;
	const result = await ProgramService.getAllPrograms(category);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Programs fetched successfully",
		data: result,
	});
});

const getProgramBySlug = catchAsync(async (req: Request, res: Response) => {
	const result = await ProgramService.getProgramBySlug(req.params.slug as string);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Program fetched successfully",
		data: result,
	});
});

const createProgram = catchAsync(async (req: Request, res: Response) => {
	const result = await ProgramService.createProgram(req.body);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.CREATED,
		message: "Program created successfully",
		data: result,
	});
});

const updateProgram = catchAsync(async (req: Request, res: Response) => {
	const result = await ProgramService.updateProgram(
		req.params.id as string,
		req.body,
	);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Program updated successfully",
		data: result,
	});
});

const deleteProgram = catchAsync(async (req: Request, res: Response) => {
	await ProgramService.deleteProgram(req.params.id as string);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Program deleted successfully",
		data: null,
	});
});

export const ProgramController = {
	getAllPrograms,
	getProgramBySlug,
	createProgram,
	updateProgram,
	deleteProgram,
};
