import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { NotificationEvent } from '@app/shared';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly botToken: string;
  private readonly chatId: string;
  private readonly apiUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.botToken = this.configService.getOrThrow<string>('TELEGRAM_BOT_TOKEN');
    this.chatId = this.configService.getOrThrow<string>('TELEGRAM_CHAT_ID');
    this.apiUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  async sendNotification(event: NotificationEvent): Promise<void> {
    const text = this.formatMessage(event);

    this.logger.log(
      `Sending Telegram notification for event id=${event.id} type=${event.type}`,
    );

    await firstValueFrom(
      this.httpService.post(`${this.apiUrl}/sendMessage`, {
        chat_id: this.chatId,
        text,
        parse_mode: 'HTML',
      }),
    );
  }

  private formatMessage(event: NotificationEvent): string {
    const payloadStr = JSON.stringify(event.payload, null, 2);
    return (
      `🔔 <b>Новое событие</b>\n\n` +
      `📌 <b>Тип:</b> <code>${event.type}</code>\n` +
      `🆔 <b>ID:</b> <code>${event.id}</code>\n` +
      `🕐 <b>Время:</b> ${new Date(event.createdAt).toLocaleString('ru-RU')}\n\n` +
      `📦 <b>Данные:</b>\n<pre>${payloadStr}</pre>`
    );
  }
}
