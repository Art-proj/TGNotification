import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { NotificationEvent } from '@app/shared';
import { TelegramService } from './telegram.service';

@Controller()
export class TelegramController {
  private readonly logger = new Logger(TelegramController.name);

  constructor(private readonly telegramService: TelegramService) {}

  @EventPattern('telegram_queue')
  async handleTelegramNotification(
    @Payload() event: NotificationEvent,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    const channel = context.getChannelRef();
    const message = context.getMessage();

    try {
      await this.telegramService.sendNotification(event);
      channel.ack(message);
      this.logger.log(
        `[SUCCESS] Telegram notification sent for event id=${event.id}`,
      );
    } catch (error) {
      this.logger.error(
        `[FAILED] Could not send Telegram notification for event id=${event.id}. Error: ${(error as Error).message}`,
      );
      channel.nack(message, false, false);
    }
  }
}
