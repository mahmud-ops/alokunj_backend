import ejs from "ejs";
import nodemailer from "nodemailer";
import path from "node:path";
import config from "../config";

export const transporter = nodemailer.createTransport({
	host: "smtp.gmail.com",
	port: 587,
	secure: false,
	auth: {
		user: config.smtp_user,
		pass: config.smtp_password,
	},
});

export const sendTemplateEmail = async (options: {
	to: string;
	subject: string;
	templateName: string;
	data: Record<string, unknown>;
}) => {
	const templatePath = path.join(
		process.cwd(),
		"src",
		"app",
		"templates",
		`${options.templateName}.ejs`,
	);
	const html = await ejs.renderFile(templatePath, options.data);

	await transporter.sendMail({
		from: config.email_sender,
		to: options.to,
		subject: options.subject,
		html,
	});
};
