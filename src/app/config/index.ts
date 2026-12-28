import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

export default {
	node_env: process.env.NODE_ENV || "development",
	port: process.env.PORT || "5000",
	app_url: process.env.APP_URL || "http://localhost:5000",
	frontend_url: process.env.FRONTEND_URL || "http://localhost:3000",
	database_url: process.env.DATABASE_URL!,
	bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS || 10),
	jwt_access_secret: process.env.JWT_ACCESS_SECRET!,
	jwt_refresh_secret: process.env.JWT_REFRESH_SECRET!,
	jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
	jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
	admin_name: process.env.ADMIN_NAME || "Center Owner",
	admin_email: process.env.ADMIN_EMAIL || "admin@alokunj.local",
	admin_password: process.env.ADMIN_PASSWORD || "ChangeMe123!",
	redis_user: process.env.REDIS_USER || "default",
	redis_password: process.env.REDIS_PASSWORD || "",
	redis_host: process.env.REDIS_HOST || "127.0.0.1",
	redis_port: Number(process.env.REDIS_PORT || 6379),
	smtp_user: process.env.SMTP_USER || "",
	smtp_password: process.env.SMTP_PASSWORD || "",
	email_sender: process.env.EMAIL_SENDER || "AloKunj Center <no-reply@alokunj.local>",
	cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "",
	cloudinary_api_key: process.env.CLOUDINARY_API_KEY || "",
	cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET || "",
	llm_base_url: process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1",
	llm_api_key: process.env.LLM_API_KEY || "",
	llm_model: process.env.LLM_MODEL || "llama-3.1-8b-instant",
};
