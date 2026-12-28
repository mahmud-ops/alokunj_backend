import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { uploadMedia } from "../../lib/multer";
import { auth } from "../../middleware/checkAuth";
import { MediaController } from "./media.controller";

const router = Router();

router.post(
	"/upload",
	auth(Role.ADMIN, Role.STAFF),
	uploadMedia.single("file"),
	MediaController.uploadFile,
);
router.delete(
	"/:id",
	auth(Role.ADMIN, Role.STAFF),
	MediaController.deleteMedia,
);

export const MediaRoutes = router;
