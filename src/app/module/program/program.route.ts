import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { ProgramController } from "./program.controller";
import { ProgramValidation } from "./program.validation";

const router = Router();

router.get("/", ProgramController.getAllPrograms);
router.get("/:slug", ProgramController.getProgramBySlug);
router.post(
	"/",
	auth(Role.ADMIN, Role.STAFF),
	validateRequest(ProgramValidation.createProgramSchema),
	ProgramController.createProgram,
);
router.patch(
	"/:id",
	auth(Role.ADMIN, Role.STAFF),
	validateRequest(ProgramValidation.updateProgramSchema),
	ProgramController.updateProgram,
);
router.delete(
	"/:id",
	auth(Role.ADMIN, Role.STAFF),
	ProgramController.deleteProgram,
);

export const ProgramRoutes = router;
