import cron from "node-cron";
import { subHours } from "date-fns";
import { deleteFromCloudinary } from "./cloudinary";
import { prisma } from "./prisma";
import { invalidateCacheByPattern } from "./redis";

export const registerCronJobs = () => {
	// Publish scheduled posts every 15 minutes
	cron.schedule("*/15 * * * *", async () => {
		try {
			const now = new Date();
			const result = await prisma.post.updateMany({
				where: {
					status: "DRAFT",
					isDeleted: false,
					publishedAt: { lte: now },
				},
				data: { status: "PUBLISHED" },
			});
			if (result.count > 0) {
				await invalidateCacheByPattern("posts:*");
				console.log(`Published ${result.count} scheduled post(s).`);
			}
		} catch (error) {
			console.error("Scheduled post cron error:", error);
		}
	});

	// Clean up orphaned unattached media older than 24h daily at 3:00 AM
	cron.schedule("0 3 * * *", async () => {
		try {
			const cutoff = subHours(new Date(), 24);
			const orphans = await prisma.media.findMany({
				where: {
					albumId: null,
					createdAt: { lt: cutoff },
				},
			});
			for (const item of orphans) {
				await deleteFromCloudinary(
					item.publicId,
					item.type === "VIDEO" ? "video" : "image",
				);
				await prisma.media.delete({ where: { id: item.id } });
			}
			if (orphans.length > 0) {
				console.log(`Cleaned up ${orphans.length} orphaned media item(s).`);
			}
		} catch (error) {
			console.error("Orphan media cleanup cron error:", error);
		}
	});
};
