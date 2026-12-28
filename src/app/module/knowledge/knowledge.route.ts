import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { KnowledgeController } from "./knowledge.controller";
import { KnowledgeValidation } from "./knowledge.validation";

const router = Router();

router.post(
	"/chat",
	validateRequest(KnowledgeValidation.chatSchema),
	KnowledgeController.chat,
);

router.get(
	"/",
	auth(Role.ADMIN, Role.STAFF),
	KnowledgeController.listKnowledge,
);
router.post(
	"/",
	auth(Role.ADMIN, Role.STAFF),
	validateRequest(KnowledgeValidation.createKnowledgeSchema),
	KnowledgeController.createKnowledge,
);
router.patch(
	"/:id",
	auth(Role.ADMIN, Role.STAFF),
	validateRequest(KnowledgeValidation.updateKnowledgeSchema),
	KnowledgeController.updateKnowledge,
);
router.delete(
	"/:id",
	auth(Role.ADMIN, Role.STAFF),
	KnowledgeController.deleteKnowledge,
);

export const KnowledgeRoutes = router;
