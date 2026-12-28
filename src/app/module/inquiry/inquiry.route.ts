import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { InquiryController } from "./inquiry.controller";
import { InquiryValidation } from "./inquiry.validation";

const router = Router();

router.post(
	"/",
	validateRequest(InquiryValidation.createInquirySchema),
	InquiryController.createInquiry,
);
router.get(
	"/",
	auth(Role.ADMIN, Role.STAFF),
	InquiryController.getAllInquiries,
);
router.patch(
	"/:id",
	auth(Role.ADMIN, Role.STAFF),
	validateRequest(InquiryValidation.updateInquirySchema),
	InquiryController.updateInquiry,
);

export const InquiryRoutes = router;
