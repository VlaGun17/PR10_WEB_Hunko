import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { PrescriptionsController } from './prescriptions.controller';
import { MailService } from './mail.service';
import { EventsGateway } from './events.gateway';

@Module({
  controllers: [NotificationsController, PrescriptionsController],
  providers: [EventsGateway, MailService],
})
export class NotificationsModule {}
