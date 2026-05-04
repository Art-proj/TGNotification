import {
  Inject,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { randomUUID } from 'crypto';
import { catchError, firstValueFrom, retry, timer } from 'rxjs';
import { NotificationEvent } from '@app/shared';
import { SendEventDto } from './dto/send-event.dto';

const MAX_PUBLISH_RETRIES = 3;

@Injectable()
export class ProducerService implements OnModuleInit {
  private readonly logger = new Logger(ProducerService.name);

  constructor(
    @Inject('RABBITMQ_CLIENT') private readonly client: ClientProxy,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.client.connect();
    this.logger.log('Connected to RabbitMQ');
  }

  async sendEvent(
    dto: SendEventDto,
  ): Promise<{ success: boolean; eventId: string }> {
    const event: NotificationEvent = {
      id: randomUUID(),
      type: dto.type,
      payload: dto.payload,
      createdAt: new Date().toISOString(),
    };

    await firstValueFrom(
      this.client.emit('notification_queue', event).pipe(
        retry({
          count: MAX_PUBLISH_RETRIES,
          delay: (error, attempt) => {
            this.logger.warn(
              `[RETRY] Publish attempt ${attempt}/${MAX_PUBLISH_RETRIES} for event ${event.id}. Error: ${error.message}`,
            );
            return timer(attempt * 1000);
          },
        }),
        catchError((error) => {
          this.logger.error(
            `[FAILED] Event ${event.id} could not be published after ${MAX_PUBLISH_RETRIES} retries: ${error.message}`,
          );
          throw error;
        }),
      ),
    );

    this.logger.log(
      `[SUCCESS] Event published: id=${event.id} type=${event.type}`,
    );
    return { success: true, eventId: event.id };
  }
}
