import { Test, TestingModule } from '@nestjs/testing';
import { ConsumerService } from './consumer.service';
import { ClientProxy } from '@nestjs/microservices';

describe('ConsumerService', () => {
  let service: ConsumerService;
  let clientProxy: ClientProxy;

  const mockClientProxy = {
    connect: jest.fn(),
    emit: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsumerService,
        {
          provide: 'RABBITMQ_CLIENT',
          useValue: mockClientProxy,
        },
      ],
    }).compile();

    service = module.get<ConsumerService>(ConsumerService);
    clientProxy = module.get<ClientProxy>('RABBITMQ_CLIENT');
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should forward event to telegram_queue after processing', async () => {
    const event = {
      id: 'test-id',
      type: 'test.type',
      payload: {},
      createdAt: new Date().toISOString(),
    };

    await service.process(event);

    expect(mockClientProxy.emit).toHaveBeenCalledWith('telegram_queue', event);
  });
});
