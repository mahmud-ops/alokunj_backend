import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Application, type Request, type Response } from "express";
import httpStatus from "http-status";
import config from "./app/config";
import { globalErrorHandler } from "./app/middleware/globalErrorHandler";
import { notFound } from "./app/middleware/notFound";
import { AlbumRoutes } from "./app/module/album/album.route";
import { AuthRoutes } from "./app/module/auth/auth.route";
import { InquiryRoutes } from "./app/module/inquiry/inquiry.route";
import { KnowledgeRoutes } from "./app/module/knowledge/knowledge.route";
import { MediaRoutes } from "./app/module/media/media.route";
import { ProgramRoutes } from "./app/module/program/program.route";
import { SiteRoutes } from "./app/module/site/site.route";
import { UserRoutes } from "./app/module/user/user.route";

const app: Application = express();

app.use(
	cors({
		origin: config.frontend_url,
		credentials: true,
	}),
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth", AuthRoutes);
app.use("/api/v1/users", UserRoutes);
app.use("/api/v1/site", SiteRoutes);
app.use("/api/v1/programs", ProgramRoutes);
app.use("/api/v1/albums", AlbumRoutes);
app.use("/api/v1/media", MediaRoutes);
app.use("/api/v1/inquiries", InquiryRoutes);
app.use("/api/v1/knowledge", KnowledgeRoutes);

app.get("/api/v1/health", (_req: Request, res: Response) => {
	res.status(httpStatus.OK).json({
		success: true,
		message: "AloKunj Backend is healthy",
	});
});

app.get("/", (_req: Request, res: Response) => {
	res.status(httpStatus.OK).json({
		success: true,
		message: "Welcome to AloKunj Backend",
	});
});

app.use(globalErrorHandler);
app.use(notFound);

export default app;
