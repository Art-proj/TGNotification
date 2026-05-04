import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProducerService } from './producer.service';
import { SendEventDto } from './dto/send-event.dto';

@ApiTags('Events')
@Controller('events')
export class ProducerController {
  constructor(private readonly producerService: ProducerService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Send a new notification event to RabbitMQ' })
  @ApiResponse({ status: 202, description: 'The event has been successfully accepted and published.' })
  @ApiResponse({ status: 400, description: 'Bad Request (validation error).' })
  sendEvent(@Body() dto: SendEventDto) {
    return this.producerService.sendEvent(dto);
  }
}
