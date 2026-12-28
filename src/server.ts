import app from "./app";
import config from "./app/config";
import { registerCronJobs } from "./app/lib/cron";
import { transporter } from "./app/lib/nodemailer";
import { prisma } from "./app/lib/prisma";
import { redisClient } from "./app/lib/redis";
import { seedAdmin, seedSiteSettings } from "./app/utils/seed";

const PORT = config.port;

const main = async () => {
	try {
		await prisma.$connect();
		console.log("Connected to PostgreSQL successfully.");

		try {
			await redisClient.connect();
			console.log("Redis connected successfully.");
		} catch (err) {
			console.warn("Redis unavailable, continuing without cache:", err);
		}

		if (config.smtp_user && config.smtp_password) {
			try {
				await transporter.verify();
				console.log("Nodemailer connected successfully.");
			} catch (err) {
				console.warn("Nodemailer verification failed:", err);
			}
		}

		await seedAdmin();
		await seedSiteSettings();
		registerCronJobs();

		app.listen(PORT, () => {
			console.log(`Server is running on port ${PORT}`);
		});
	} catch (error) {
		console.error("Error starting the server:", error);
		await prisma.$disconnect();
		process.exit(1);
	}
};

main();
