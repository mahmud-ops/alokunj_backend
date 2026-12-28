import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { UserController } from "./user.controller";
import { UserValidation } from "./user.validation";

const router = Router();

router.get("/", auth(Role.ADMIN), UserController.getAllUsers);
router.get("/:id", auth(Role.ADMIN), UserController.getUserById);
router.post(
	"/",
	auth(Role.ADMIN),
	validateRequest(UserValidation.createUserSchema),
	UserController.createUser,
);
router.patch(
	"/:id",
	auth(Role.ADMIN),
	validateRequest(UserValidation.updateUserSchema),
	UserController.updateUser,
);
router.delete("/:id", auth(Role.ADMIN), UserController.deleteUser);

export const UserRoutes = router;
