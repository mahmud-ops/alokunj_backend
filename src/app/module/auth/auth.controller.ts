import type { CookieOptions, Request, Response } from "express";
import httpStatus from "http-status";
import config from "../../config";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthService } from "./auth.service";

const cookieOptions: CookieOptions = {
	httpOnly: true,
	secure: config.node_env === "production",
	sameSite: "lax",
};

const register = catchAsync(async (req: Request, res: Response) => {
	const result = await AuthService.register(req.body);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.CREATED,
		message: "User registered successfully",
		data: result,
	});
});

const login = catchAsync(async (req: Request, res: Response) => {
	const { accessToken, refreshToken, user } = await AuthService.login(req.body);

	res.cookie("accessToken", accessToken, {
		...cookieOptions,
		maxAge: 15 * 60 * 1000,
	});
	res.cookie("refreshToken", refreshToken, {
		...cookieOptions,
		maxAge: 7 * 24 * 60 * 60 * 1000,
	});

	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Logged in successfully",
		data: { user },
	});
});

const refresh = catchAsync(async (req: Request, res: Response) => {
	const { accessToken, refreshToken } = await AuthService.refresh(
		req.cookies.refreshToken,
	);

	res.cookie("accessToken", accessToken, {
		...cookieOptions,
		maxAge: 15 * 60 * 1000,
	});
	res.cookie("refreshToken", refreshToken, {
		...cookieOptions,
		maxAge: 7 * 24 * 60 * 60 * 1000,
	});

	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Token refreshed successfully",
		data: null,
	});
});

const logout = catchAsync(async (req: Request, res: Response) => {
	await AuthService.logout(req.user?.userId, req.cookies.refreshToken);
	res.clearCookie("accessToken", cookieOptions);
	res.clearCookie("refreshToken", cookieOptions);

	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Logged out successfully",
		data: null,
	});
});

const getMe = catchAsync(async (req: Request, res: Response) => {
	const user = await AuthService.getMe(req.user!.userId);
	sendResponse(res, {
		success: true,
		statusCode: httpStatus.OK,
		message: "Profile fetched successfully",
		data: user,
	});
});

export const AuthController = {
	register,
	login,
	refresh,
	logout,
	getMe,
};
