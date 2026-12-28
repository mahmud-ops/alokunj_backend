import config from "../../config";
import type { InquiryStatus, InquiryType } from "../../../generated/prisma/enums";
import { sendTemplateEmail } from "../../lib/nodemailer";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

const createInquiry = async (payload: {
	parentName: string;
	email: string;
	phone: string;
	childAge?: string;
	programId?: string;
	inquiryType?: InquiryType;
	message: string;
}) => {
	const inquiry = await prisma.inquiry.create({ data: payload });

	// Send emails in background without failing the inquiry if SMTP is not yet configured
	if (config.smtp_user && config.smtp_password) {
		Promise.allSettled([
			sendTemplateEmail({
				to: payload.email,
				subject: "We received your inquiry — AloKunj Center",
				templateName: "inquiry-confirmation",
				data: {
					parentName: payload.parentName,
					inquiryType: inquiry.inquiryType,
				},
			}),
			sendTemplateEmail({
				to: config.admin_email,
				subject: `New ${inquiry.inquiryType} Inquiry from ${payload.parentName}`,
				templateName: "inquiry-admin-alert",
				data: {
					parentName: payload.parentName,
					email: payload.email,
					phone: payload.phone,
					childAge: payload.childAge,
					inquiryType: inquiry.inquiryType,
					message: payload.message,
				},
			}),
		]).catch(console.error);
	}

	return inquiry;
};

const getAllInquiries = async (status?: InquiryStatus, page = 1, limit = 10) => {
	const skip = (page - 1) * limit;
	const where = status ? { status } : {};

	const [data, total] = await Promise.all([
		prisma.inquiry.findMany({
			where,
			skip,
			take: limit,
			orderBy: { createdAt: "desc" },
			include: { program: { select: { id: true, title: true } } },
		}),
		prisma.inquiry.count({ where }),
	]);

	return {
		data,
		meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
	};
};

const updateInquiry = async (
	id: string,
	payload: { status?: InquiryStatus; staffNotes?: string },
) => {
	const existing = await prisma.inquiry.findUnique({ where: { id } });
	if (!existing) throw new AppError(404, "Inquiry not found");

	return prisma.inquiry.update({ where: { id }, data: payload });
};

export const InquiryService = {
	createInquiry,
	getAllInquiries,
	updateInquiry,
};
