import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { AlbumController } from "./album.controller";
import { AlbumValidation } from "./album.validation";

const router = Router();

router.get("/", AlbumController.getAllAlbums);
router.get("/:slug", AlbumController.getAlbumBySlug);
router.post(
	"/",
	auth(Role.ADMIN, Role.STAFF),
	validateRequest(AlbumValidation.createAlbumSchema),
	AlbumController.createAlbum,
);
router.patch(
	"/:id",
	auth(Role.ADMIN, Role.STAFF),
	validateRequest(AlbumValidation.updateAlbumSchema),
	AlbumController.updateAlbum,
);
router.delete(
	"/:id",
	auth(Role.ADMIN, Role.STAFF),
	AlbumController.deleteAlbum,
);

export const AlbumRoutes = router;
