import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { NotificationEvent } from '@app/shared';
import { ConsumerService } from './consumer.service';
import { RetryStrategy } from './retry/retry.strategy';

@Controller()
export class ConsumerController {
  constructor(
    private readonly consumerService: ConsumerService,
    private readonly retryStrategy: RetryStrategy,
  ) {}

  @EventPattern('notification_queue')
  async handleNotification(
    @Payload() event: NotificationEvent,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    const channel = context.getChannelRef();
    const message = context.getMessage();
    const retryCount = this.retryStrategy.getRetryCount(message);

    try {
      await this.consumerService.process(event);
      channel.ack(message);
      this.retryStrategy.logSuccess(event.id, event.type);
    } catch (error) {
      if (this.retryStrategy.shouldRetry(message)) {
        this.retryStrategy.logRetry(event.id, retryCount, error as Error);
        channel.nack(message, false, false);
      } else {
        this.retryStrategy.logDead(event.id, retryCount);
        await this.consumerService.sendToDlq(event, channel, message);
        channel.ack(message);
      }
    }
  }
}
