import { Test, TestingModule } from '@nestjs/testing';
import { ProducerService } from './producer.service';
import { ClientProxy } from '@nestjs/microservices';
import { of } from 'rxjs';

describe('ProducerService', () => {
  let service: ProducerService;
  let clientProxy: ClientProxy;

  const mockClientProxy = {
    connect: jest.fn(),
    emit: jest.fn().mockReturnValue(of({})),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProducerService,
        {
          provide: 'RABBITMQ_CLIENT',
          useValue: mockClientProxy,
        },
      ],
    }).compile();

    service = module.get<ProducerService>(ProducerService);
    clientProxy = module.get<ClientProxy>('RABBITMQ_CLIENT');
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should connect to RabbitMQ on init', async () => {
    await service.onModuleInit();
    expect(mockClientProxy.connect).toHaveBeenCalled();
  });

  it('should send an event successfully', async () => {
    const dto = { type: 'test.event', payload: { foo: 'bar' } };
    const result = await service.sendEvent(dto);

    expect(result.success).toBe(true);
    expect(result.eventId).toBeDefined();
    expect(mockClientProxy.emit).toHaveBeenCalledWith(
      'notification_queue',
      expect.objectContaining({
        type: 'test.event',
        payload: { foo: 'bar' },
        id: expect.any(String),
        createdAt: expect.any(String),
      }),
    );
  });
});
