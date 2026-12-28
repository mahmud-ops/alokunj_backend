import {
	deleteFromCloudinary,
	uploadBufferToCloudinary,
} from "../../lib/cloudinary";
import { prisma } from "../../lib/prisma";
import { invalidateCacheByPattern } from "../../lib/redis";
import { AppError } from "../../utils/AppError";

const uploadFile = async (
	file: Express.Multer.File,
	uploaderId: string,
	options: { albumId?: string; caption?: string; hasConsent?: boolean },
) => {
	const isVideo = file.mimetype.startsWith("video/");
	const uploaded = await uploadBufferToCloudinary(
		file.buffer,
		"alokunj/media",
		isVideo ? "video" : "image",
	);

	const media = await prisma.media.create({
		data: {
			url: uploaded.secure_url,
			publicId: uploaded.public_id,
			type: isVideo ? "VIDEO" : "IMAGE",
			caption: options.caption || "",
			mimeType: file.mimetype,
			sizeBytes: file.size,
			hasConsent: Boolean(options.hasConsent),
			albumId: options.albumId || null,
			uploaderId,
		},
	});

	await invalidateCacheByPattern("albums:*");
	return media;
};

const deleteMedia = async (id: string) => {
	const media = await prisma.media.findUnique({ where: { id } });
	if (!media) throw new AppError(404, "Media not found");

	await deleteFromCloudinary(
		media.publicId,
		media.type === "VIDEO" ? "video" : "image",
	);
	await prisma.media.delete({ where: { id } });
	await invalidateCacheByPattern("albums:*");
};

export const MediaService = { uploadFile, deleteMedia };
