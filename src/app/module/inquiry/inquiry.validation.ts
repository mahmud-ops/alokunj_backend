import { z } from "zod";
import { InquiryStatus, InquiryType } from "../../../generated/prisma/enums";

const createInquirySchema = z.object({
	parentName: z.string().min(2),
	email: z.string().email(),
	phone: z.string().min(5),
	childAge: z.string().optional(),
	programId: z.string().uuid().optional(),
	inquiryType: z.nativeEnum(InquiryType).optional(),
	message: z.string().min(5),
});

const updateInquirySchema = z.object({
	status: z.nativeEnum(InquiryStatus).optional(),
	staffNotes: z.string().optional(),
});

export const InquiryValidation = { createInquirySchema, updateInquirySchema };
