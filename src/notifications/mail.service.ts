import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter = nodemailer.createTransport({
    host: 'localhost',
    port: 1025,
    ignoreTLS: true,
  });

  async sendNotificationEmail(to: string, subject: string, htmlContent: string) {
    const info = await this.transporter.sendMail({
      from: '"Online Pharmacy" <no-reply@pharmacy.local>',
      to,
      subject,
      html: htmlContent,
    });
    console.log(`[MailService] Лист успішно надіслано на адресу ${to} (Message ID: ${info.messageId})`);
  }
}
