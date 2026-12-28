import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AlbumService } from "./album.service";

const getAllAlbums = catchAsync(async (_req: Request, res: Response) => {
	const result = await AlbumService.getAllAlbums();
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Albums fetched successfully",
		data: result,
	});
});

const getAlbumBySlug = catchAsync(async (req: Request, res: Response) => {
	const result = await AlbumService.getAlbumBySlug(req.params.slug as string);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Album fetched successfully",
		data: result,
	});
});

const createAlbum = catchAsync(async (req: Request, res: Response) => {
	const result = await AlbumService.createAlbum(req.body);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.CREATED,
		message: "Album created successfully",
		data: result,
	});
});

const updateAlbum = catchAsync(async (req: Request, res: Response) => {
	const result = await AlbumService.updateAlbum(
		req.params.id as string,
		req.body,
	);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Album updated successfully",
		data: result,
	});
});

const deleteAlbum = catchAsync(async (req: Request, res: Response) => {
	await AlbumService.deleteAlbum(req.params.id as string);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Album deleted successfully",
		data: null,
	});
});

export const AlbumController = {
	getAllAlbums,
	getAlbumBySlug,
	createAlbum,
	updateAlbum,
	deleteAlbum,
};
