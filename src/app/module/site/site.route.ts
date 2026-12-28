import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { SiteController } from "./site.controller";
import { SiteValidation } from "./site.validation";

const router = Router();

router.get("/", SiteController.getSiteSettings);
router.patch(
	"/",
	auth(Role.ADMIN, Role.STAFF),
	validateRequest(SiteValidation.updateSiteSchema),
	SiteController.updateSiteSettings,
);

export const SiteRoutes = router;
