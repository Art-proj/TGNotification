import { Injectable, Logger } from '@nestjs/common';

export const MAX_RETRIES = 3;

@Injectable()
export class RetryStrategy {
  private readonly logger = new Logger(RetryStrategy.name);

  getRetryCount(message: Record<string, any>): number {
    const xDeath = message.properties?.headers?.['x-death'];
    if (!Array.isArray(xDeath) || xDeath.length === 0) return 0;
    return Number(xDeath[0]?.count) || 0;
  }

  shouldRetry(message: Record<string, any>): boolean {
    return this.getRetryCount(message) < MAX_RETRIES;
  }

  logSuccess(eventId: string, type: string): void {
    this.logger.log(`[SUCCESS] Event processed: id=${eventId} type=${type}`);
  }

  logRetry(eventId: string, attempt: number, error: Error): void {
    this.logger.warn(
      `[RETRY] Event ${eventId} failed. Attempt ${attempt + 1}/${MAX_RETRIES}. ` +
        `Will retry via DLX after TTL. Error: ${error.message}`,
    );
  }

  logDead(eventId: string, attempt: number): void {
    this.logger.error(
      `[DEAD] Event ${eventId} exceeded max retries (${attempt}/${MAX_RETRIES}). Moving to DLQ.`,
    );
  }
}
