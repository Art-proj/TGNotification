import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'],
        queue: 'notification_queue',
        noAck: false,
        queueOptions: {
          durable: true,
          arguments: {
            'x-dead-letter-exchange': 'notification.dlx',
          },
        },
      },
    },
  );

  await app.listen();
  Logger.log('Consumer microservice is listening on notification_queue', 'Bootstrap');
}

bootstrap();
