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
exports.BillService = void 0;
const data_source_1 = require("../data-source");
const Bill_1 = require("../entities/Bill");
const Participant_1 = require("../entities/Participant");
class BillService {
    constructor() {
        this.billRepository = data_source_1.AppDataSource.getRepository(Bill_1.Bill);
        this.participantRepository = data_source_1.AppDataSource.getRepository(Participant_1.Participant);
    }
    getAll() {
        return __awaiter(this, arguments, void 0, function* (page = 1, limit = 10) {
            const [bills, total] = yield this.billRepository.findAndCount({
                skip: (page - 1) * limit,
                take: limit,
                relations: ["participants"],
                order: { createdAt: "DESC" },
            });
            return {
                data: bills.map((bill) => (Object.assign(Object.assign({}, bill), { participantsCount: bill.participants.length, totalAmount: bill.participants.reduce((sum, p) => sum + Number(p.amount), 0) }))),
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            };
        });
    }
    getOne(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.billRepository.findOne({
                where: { id },
                relations: ["participants"],
            });
        });
    }
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const bill = new Bill_1.Bill();
            bill.title = data.title;
            bill.description = data.description || "";
            // Create participants
            bill.participants = data.participants.map((p) => {
                const participant = new Participant_1.Participant();
                participant.name = p.name;
                participant.email = p.email;
                participant.amount = p.amount;
                // Mock payment link for now
                participant.paymentLink = `https://payment-provider.com/pay/${Math.random().toString(36).substring(7)}`;
                return participant;
            });
            return this.billRepository.save(bill);
        });
    }
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const bill = yield this.getOne(id);
            if (!bill)
                return null;
            if (data.title)
                bill.title = data.title;
            if (data.description !== undefined)
                bill.description = data.description;
            // Simple update: if participants provided, we might need complex logic.
            // For now, let's assume we don't fully replace participants on update unless specified
            // But implementation plan was simple. Let's just save.
            return this.billRepository.save(bill);
        });
    }
    generatePaymentLink(billId, participantId) {
        return __awaiter(this, void 0, void 0, function* () {
            // In a real app, integrate with Stripe/PayPal here.
            // Returning a mock link.
            const participant = yield this.participantRepository.findOne({ where: { id: participantId, billId } });
            if (!participant)
                return null;
            if (!participant.paymentLink) {
                participant.paymentLink = `https://mock-payment.com/${billId}/${participantId}`;
                yield this.participantRepository.save(participant);
            }
            return { paymentLink: participant.paymentLink };
        });
    }
    checkPaymentStatus(billId, participantId) {
        return __awaiter(this, void 0, void 0, function* () {
            const participant = yield this.participantRepository.findOne({ where: { id: participantId, billId } });
            if (!participant)
                return null;
            // Mock random status change for demo purposes if pending
            if (participant.status === Participant_1.PaymentStatus.PENDING && Math.random() > 0.8) {
                participant.status = Participant_1.PaymentStatus.PAID;
                participant.paidAmount = participant.amount;
                yield this.participantRepository.save(participant);
            }
            return { status: participant.status, paidAmount: participant.paidAmount };
        });
    }
}
exports.BillService = BillService;
