"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const BillController_1 = require("../controllers/BillController");
const validateResource_1 = require("../middleware/validateResource");
const billSchemas_1 = require("../schemas/billSchemas");
const router = (0, express_1.Router)();
router.get("/bills", BillController_1.getBills);
router.post("/bills", (0, validateResource_1.validate)(billSchemas_1.CreateBillSchema), BillController_1.createBill);
router.get("/bills/:id", BillController_1.getBill);
router.put("/bills/:id", (0, validateResource_1.validate)(billSchemas_1.UpdateBillSchema), BillController_1.updateBill);
// Participant/Payment specific
router.post("/bills/:billId/participants/:participantId/generate-link", BillController_1.generatePaymentLink);
router.post("/bills/:billId/participants/:participantId/check-status", BillController_1.checkPaymentStatus);
exports.default = router;
