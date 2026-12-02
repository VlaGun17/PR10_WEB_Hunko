"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrescriptionsController = void 0;
const common_1 = require("@nestjs/common");
const events_gateway_1 = require("./events.gateway");
const mail_service_1 = require("./mail.service");
let PrescriptionsController = class PrescriptionsController {
    eventsGateway;
    mailService;
    constructor(eventsGateway, mailService) {
        this.eventsGateway = eventsGateway;
        this.mailService = mailService;
    }
    async updateStatus(id, body) {
        const roomId = `prescription_${id}`;
        const payload = { event: 'prescriptionApproved', status: body.status };
        this.eventsGateway.emitToRoom(roomId, 'prescriptionApproved', payload);
        console.log(`[EventsGateway] Сповіщення надіслано в кімнату ${roomId}:`, payload);
        await this.mailService.sendNotificationEmail(body.customerEmail, `Рецепт №${id}: верифікацію пройдено, ліки готові`, this.buildTemplate(id, body.status));
        return {
            success: true,
            message: 'Статус рецепта оновлено, сповіщення надіслано в кімнату та на пошту',
        };
    }
    buildTemplate(id, status) {
        return `
<!DOCTYPE html>
<html lang="uk">
<body style="margin:0;padding:0;background:#f2f5f7;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:20px 10px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:8px;">
        <tr><td style="background:#2a9d8f;color:#ffffff;padding:20px;font-size:24px;font-weight:bold;text-align:center;border-radius:8px 8px 0 0;">
          Online Pharmacy
        </td></tr>
        <tr><td style="padding:24px;color:#333333;">
          <h2 style="margin-top:0;">Ваш рецепт верифіковано</h2>
          <p>Фармацевт перевірив рецепт, ліки готові до видачі.</p>
          <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;">
            <tr><td style="border-bottom:1px solid #e0e0e0;"><b>Номер рецепта</b></td><td style="border-bottom:1px solid #e0e0e0;">${id}</td></tr>
            <tr><td style="border-bottom:1px solid #e0e0e0;"><b>Статус</b></td><td style="border-bottom:1px solid #e0e0e0;">${status}</td></tr>
          </table>
          <p style="text-align:center;margin-top:28px;">
            <a href="http://localhost:3001" style="background:#2a9d8f;color:#ffffff;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Переглянути замовлення</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
    }
};
exports.PrescriptionsController = PrescriptionsController;
__decorate([
    (0, common_1.Patch)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PrescriptionsController.prototype, "updateStatus", null);
exports.PrescriptionsController = PrescriptionsController = __decorate([
    (0, common_1.Controller)('prescriptions'),
    __metadata("design:paramtypes", [events_gateway_1.EventsGateway, mail_service_1.MailService])
], PrescriptionsController);
//# sourceMappingURL=prescriptions.controller.js.map