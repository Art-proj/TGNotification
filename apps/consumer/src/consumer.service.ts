import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Channel } from 'amqplib';
import { NotificationEvent } from '@app/shared';

@Injectable()
export class ConsumerService implements OnModuleInit {
  private readonly logger = new Logger(ConsumerService.name);

  constructor(
    @Inject('RABBITMQ_CLIENT') private readonly client: ClientProxy,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.client.connect();
  }

  async process(event: NotificationEvent): Promise<void> {
    this.logger.log(
      `Processing event id=${event.id} type=${event.type} createdAt=${event.createdAt}`,
    );

    this.client.emit('telegram_queue', event);
    this.logger.log(`Event ${event.id} forwarded to telegram_queue`);
  }

  async sendToDlq(
    event: NotificationEvent,
    channel: Channel,
    message: any,
  ): Promise<void> {
    channel.sendToQueue(
      'notification_dlq',
      Buffer.from(JSON.stringify(event)),
      {
        persistent: true,
        headers: {
          'x-original-event-id': event.id,
          'x-original-event-type': event.type,
          'x-failed-at': new Date().toISOString(),
          'x-original-headers': message.properties?.headers,
        },
      },
    );
    this.logger.error(`Event ${event.id} published to notification_dlq`);
  }
}
