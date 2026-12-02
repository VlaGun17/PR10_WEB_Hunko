import { Controller, Sse, MessageEvent } from '@nestjs/common';
import { Observable, interval, map } from 'rxjs';

@Controller('notifications')
export class NotificationsController {
  @Sse('events/stream')
  sendEvents(): Observable<MessageEvent> {
    return interval(5000).pipe(
      map((num) => ({
        data: { timestamp: new Date().toISOString(), tick: num, status: 'Сервер працює' },
      })),
    );
  }
}
