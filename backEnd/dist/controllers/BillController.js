"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPaymentStatus = exports.generatePaymentLink = exports.updateBill = exports.createBill = exports.getBill = exports.getBills = void 0;
const BillService_1 = require("../services/BillService");
const billService = new BillService_1.BillService();
const getBills = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const result = yield billService.getAll(page, limit);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ message: "Error fetching bills", error });
    }
});
exports.getBills = getBills;
const getBill = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const bill = yield billService.getOne(req.params.id);
        if (!bill) {
            return res.status(404).json({ message: "Bill not found" });
        }
        res.json(bill);
    }
    catch (error) {
        res.status(500).json({ message: "Error fetching bill", error });
    }
});
exports.getBill = getBill;
const createBill = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const bill = yield billService.create(req.body);
        res.status(201).json(bill);
    }
    catch (error) {
        res.status(500).json({ message: "Error creating bill", error });
    }
});
exports.createBill = createBill;
const updateBill = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const bill = yield billService.update(req.params.id, req.body);
        if (!bill) {
            return res.status(404).json({ message: "Bill not found" });
        }
        res.json(bill);
    }
    catch (error) {
        res.status(500).json({ message: "Error updating bill", error });
    }
});
exports.updateBill = updateBill;
const generatePaymentLink = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield billService.generatePaymentLink(req.params.billId, req.params.participantId);
        if (!result) {
            return res.status(404).json({ message: "Participant not found" });
        }
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ message: "Error generating link", error });
    }
});
exports.generatePaymentLink = generatePaymentLink;
const checkPaymentStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield billService.checkPaymentStatus(req.params.billId, req.params.participantId);
        if (!result) {
            return res.status(404).json({ message: "Participant not found" });
        }
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ message: "Error checking status", error });
    }
});
exports.checkPaymentStatus = checkPaymentStatus;
