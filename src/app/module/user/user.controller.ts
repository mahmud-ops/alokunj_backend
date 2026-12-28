import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { UserService } from "./user.service";

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
	const page = Number(req.query.page || 1);
	const limit = Number(req.query.limit || 10);
	const result = await UserService.getAllUsers(page, limit);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Users fetched successfully",
		data: result.data,
		meta: result.meta,
	});
});

const getUserById = catchAsync(async (req: Request, res: Response) => {
	const result = await UserService.getUserById(req.params.id as string);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "User fetched successfully",
		data: result,
	});
});

const createUser = catchAsync(async (req: Request, res: Response) => {
	const result = await UserService.createUser(req.body);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.CREATED,
		message: "User created successfully",
		data: result,
	});
});

const updateUser = catchAsync(async (req: Request, res: Response) => {
	const result = await UserService.updateUser(req.params.id as string, req.body);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "User updated successfully",
		data: result,
	});
});

const deleteUser = catchAsync(async (req: Request, res: Response) => {
	await UserService.deleteUser(req.params.id as string);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "User deleted successfully",
		data: null,
	});
});

export const UserController = {
	getAllUsers,
	getUserById,
	createUser,
	updateUser,
	deleteUser,
};
