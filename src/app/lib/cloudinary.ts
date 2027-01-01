import { v2 as cloudinary } from "cloudinary";
import config from "../config";
import { AppError } from "../utils/AppError";

cloudinary.config({
	cloud_name: config.cloudinary_cloud_name,
	api_key: config.cloudinary_api_key,
	api_secret: config.cloudinary_api_secret,
});

export const uploadBufferToCloudinary = (
	buffer: Buffer,
	folder: string,
	resourceType: "image" | "video" | "auto" = "auto",
): Promise<{ secure_url: string; public_id: string }> => {
	return new Promise((resolve, reject) => {
		const stream = cloudinary.uploader.upload_stream(
			{
				folder,
				resource_type: resourceType,
				quality: "auto",
				fetch_format: "auto",
			},
			(error, result) => {
				if (error || !result) {
					const errObj = error as
						| { message?: string; http_code?: number }
						| undefined;
					reject(
						new AppError(
							errObj?.http_code || 502,
							errObj?.message || "Cloudinary upload failed",
						),
					);
					return;
				}
				resolve({
					secure_url: result.secure_url,
					public_id: result.public_id,
				});
			},
		);
		stream.end(buffer);
	});
};

export const deleteFromCloudinary = async (
	publicId: string,
	resourceType: "image" | "video" = "image",
) => {
	if (!publicId) return;
	await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

export { cloudinary };
