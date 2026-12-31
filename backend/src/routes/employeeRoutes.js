import express from "express";
import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deactivateEmployee,
} from "../controllers/employeeController.js";
import {
  protect,
  authorize,
  requirePasswordChanged,
} from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import {
  createEmployeeSchema,
  updateEmployeeSchema,
  employeeIdParamSchema,
} from "../validators/employeeValidator.js";

const router = express.Router();

// All employee management routes require an active, authenticated ADMIN
router.use(protect, requirePasswordChanged, authorize("ADMIN"));

router.post("/", validate(createEmployeeSchema), createEmployee);
router.get("/", getEmployees);
router.get("/:id", validate(employeeIdParamSchema), getEmployeeById);
router.patch("/:id", validate(updateEmployeeSchema), updateEmployee);
router.patch(
  "/:id/deactivate",
  validate(employeeIdParamSchema),
  deactivateEmployee
);

export default router;