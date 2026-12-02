# Практична робота № 10

**Тема:** Комунікація у реальному часі та система нотифікацій

**Варіант 5:** Онлайн-аптека · кімната `prescription_<rxId>` · WebSocket-подія `prescriptionApproved` · email: верифікація рецепта фармацевтом та готовність ліків

## Мета роботи

- Опанувати принципи двостороннього повнодуплексного зв'язку між клієнтом і сервером у реальному часі за допомогою WebSockets та Socket.IO у NestJS.
- Навчитися створювати WebSocket Gateway, обробляти хуки життєвого циклу підключень (`OnGatewayConnection`, `OnGatewayDisconnect`) і налаштовувати CORS.
- Опанувати події, широкомовлення (broadcasting) та ізольовані канали передачі даних — кімнати (Rooms).
- Створити клієнтський інтерфейс на HTML та JavaScript для тестування взаємодії через Socket.IO.
- Засвоїти Server-Sent Events (SSE) у NestJS на основі реактивних потоків RxJS (`Observable`).
- Інтегрувати поштові сервіси та відправляти HTML-нотифікації за допомогою `nodemailer` та локального SMTP-сервера Mailpit.

## Опис проєкту

Система оповіщення користувачів онлайн-аптеки в реальному часі та через email.

- **WebSocket Gateway** (`EventsGateway`) — обробка підключень, `ping`/`pong`, широкомовлення `globalAlert`, кімнати `prescription_<rxId>` (`joinRoom`, `leaveRoom`, `emitToRoom`).
- **SSE** (`NotificationsController`) — потік системних даних кожні 5 секунд на `GET /notifications/events/stream`.
- **Email** (`MailService`) — відправка HTML-листів через `nodemailer` на SMTP-пастку Mailpit.
- **Комплексний сценарій** — `PATCH /prescriptions/:id/status` одночасно надсилає подію `prescriptionApproved` у кімнату `prescription_<id>` і HTML-лист покупцю.
- **Клієнт** (`public/client.html`) — сторінка для перевірки broadcast, кімнат та SSE.

## Технології

Node.js, NestJS, `@nestjs/websockets`, `@nestjs/platform-socket.io`, Socket.IO, RxJS, nodemailer, Docker Compose (Mailpit), TypeScript.

## Структура проєкту

```
├── docker-compose.yml
├── public/
│   └── client.html
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   └── notifications/
│       ├── notifications.module.ts
│       ├── events.gateway.ts
│       ├── notifications.controller.ts
│       ├── prescriptions.controller.ts
│       └── mail.service.ts
└── screenshots/
```

## Інструкція запуску

Потрібні Node.js 18+, npm, Docker Engine та Docker Compose V2.

1. Встановити залежності:
   ```bash
   npm install
   ```
2. Запустити SMTP-пастку Mailpit (SMTP — `1025`, Web UI — `8025`):
   ```bash
   docker compose up -d
   ```
3. Запустити застосунок (збирає TypeScript і стартує сервер на порту `3001`):
   ```bash
   npm start
   ```
4. Відкрити `public/client.html` у двох вкладках браузера (Live Server або як файл).
5. Перевірка комплексного сценарію. У клієнті ввести кімнату `prescription_101`, натиснути «Приєднатися», потім у PowerShell виконати:
   ```powershell
   Invoke-RestMethod -Method Patch -Uri http://localhost:3001/prescriptions/101/status -ContentType "application/json" -Body '{"status":"READY","customerEmail":"client@example.com"}'
   ```
6. Лист відкрити в Mailpit: http://localhost:8025

## Реалізовані рівні

### Рівень 1. Базовий

- `EventsGateway` з `cors: { origin: '*' }`, логи підключення та відключення з `socket.id`.
- `ping` → відповідь `pong` з поточним таймстемпом.
- `broadcastNotification` → `globalAlert` усім активним сокетам.
- `client.html` з полем введення, кнопкою та списком подій.

### Рівень 2. Середній

- `joinRoom` / `leaveRoom` та метод `emitToRoom(roomId, event, data)`.
- Блок кімнат у `client.html`: поле назви, кнопки приєднання та виходу, вивід подій кімнати.
- `NotificationsController` з `@Sse('events/stream')`: `interval(5000)` + `map()` повертає час сервера, номер тіку та статус.
- Слухач `EventSource` у `client.html`.

### Рівень 3. Просунутий

- Mailpit у `docker-compose.yml` (порти 1025 та 8025).
- `MailService` з методом `sendNotificationEmail(to, subject, htmlContent)` на `localhost:1025`.
- Адаптивний HTML-шаблон листа: шапка, таблиця з номером рецепта та статусом, кнопка.
- Ендпоінт `PATCH /prescriptions/:id/status`: WebSocket-сповіщення в кімнату `prescription_<id>` і лист покупцю.

## Скриншоти роботи програми

### Рівень 1

Широкомовлення між двома вкладками браузера (`ping`/`pong` та `globalAlert`):

![Broadcast у двох вкладках](screenshots/01-broadcast-two-tabs.png)

Логи підключення та відключення клієнтів на сервері:

![Логи підключення](screenshots/02-connect-disconnect-log.png)

Код `EventsGateway`:

![Код EventsGateway](screenshots/03-gateway-code.png)

### Рівень 2

Кімната `prescription_101` (подія `joined`) та потік SSE кожні 5 секунд:

![Кімнати та SSE](screenshots/04-rooms-and-sse-client.png)

Код SSE-контролера:

![Код NotificationsController](screenshots/05-sse-controller-code.png)

### Рівень 3

Код контролера зміни статусу рецепта:

![Код PrescriptionsController](screenshots/06-prescriptions-controller-code.png)

Запит `PATCH /prescriptions/101/status` та журнал сервера: сповіщення в кімнату й успішна відправка листа, без помилок:

![REST-запит і лог сервера](screenshots/07-rest-status-and-server-log.png)

Отриманий лист у Mailpit:

![Лист у Mailpit](screenshots/08-mailpit-email.png)

Код HTML-шаблону листа:

![Код HTML-шаблону](screenshots/09-email-template-code.png)

Код `MailService`:

![Код MailService](screenshots/11-mail-service-code.png)

Код клієнта `client.html`:

![Код client.html](screenshots/10-client-code.png)
