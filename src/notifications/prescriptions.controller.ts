import { Controller, Patch, Param, Body } from '@nestjs/common';
import { EventsGateway } from './events.gateway';
import { MailService } from './mail.service';

@Controller('prescriptions')
export class PrescriptionsController {
  constructor(
    private readonly eventsGateway: EventsGateway,
    private readonly mailService: MailService,
  ) {}

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string; customerEmail: string },
  ) {
    const roomId = `prescription_${id}`;
    const payload = { event: 'prescriptionApproved', status: body.status };

    this.eventsGateway.emitToRoom(roomId, 'prescriptionApproved', payload);
    console.log(`[EventsGateway] Сповіщення надіслано в кімнату ${roomId}:`, payload);

    await this.mailService.sendNotificationEmail(
      body.customerEmail,
      `Рецепт №${id}: верифікацію пройдено, ліки готові`,
      this.buildTemplate(id, body.status),
    );

    return {
      success: true,
      message: 'Статус рецепта оновлено, сповіщення надіслано в кімнату та на пошту',
    };
  }

  private buildTemplate(id: string, status: string): string {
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
}
