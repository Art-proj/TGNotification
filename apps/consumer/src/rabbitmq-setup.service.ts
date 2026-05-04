import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMQSetupService implements OnModuleInit {
  private readonly logger = new Logger(RabbitMQSetupService.name);
  private readonly RETRY_TTL_MS = 5000;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    await this.setupTopology();
  }

  private async setupTopology(): Promise<void> {
    const url = this.configService.getOrThrow<string>('RABBITMQ_URL');
    const connection = await amqp.connect(url);
    const channel = await connection.createChannel();

    await channel.assertExchange('notification.dlx', 'fanout', {
      durable: true,
    });

    await channel.assertQueue('notification_queue', {
      durable: true,
      arguments: { 'x-dead-letter-exchange': 'notification.dlx' },
    });

    await channel.assertQueue('notification_retry', {
      durable: true,
      arguments: {
        'x-message-ttl': this.RETRY_TTL_MS,
        'x-dead-letter-exchange': '',
        'x-dead-letter-routing-key': 'notification_queue',
      },
    });
    await channel.bindQueue('notification_retry', 'notification.dlx', '');

    await channel.assertQueue('notification_dlq', { durable: true });

    await channel.assertQueue('telegram_queue', { durable: true });

    await channel.close();
    await connection.close();

    this.logger.log(
      'RabbitMQ topology configured: notification_queue → DLX → retry(5s) → notification_queue | DLQ | telegram_queue',
    );
  }
}
