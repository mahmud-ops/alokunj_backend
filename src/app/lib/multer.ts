import multer from "multer";
import { AppError } from "../utils/AppError";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export const uploadMedia = multer({
	storage: multer.memoryStorage(),
	limits: {
		fileSize: 50 * 1024 * 1024, // 50MB max (videos up to 50MB; images validated smaller in service if needed)
	},
	fileFilter: (_req, file, cb) => {
		if (
			ALLOWED_IMAGE_TYPES.includes(file.mimetype) ||
			ALLOWED_VIDEO_TYPES.includes(file.mimetype)
		) {
			cb(null, true);
		} else {
			cb(new AppError(400, `Unsupported file type: ${file.mimetype}`));
		}
	},
});
