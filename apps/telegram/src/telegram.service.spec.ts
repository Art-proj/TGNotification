import { Test, TestingModule } from '@nestjs/testing';
import { TelegramService } from './telegram.service';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of } from 'rxjs';
import { NotificationEvent } from '@app/shared';

describe('TelegramService', () => {
  let service: TelegramService;
  let httpService: HttpService;

  const mockHttpService = {
    post: jest.fn().mockReturnValue(of({ data: 'ok' })),
  };

  const mockConfigService = {
    getOrThrow: jest.fn((key: string) => {
      if (key === 'TELEGRAM_BOT_TOKEN') return 'fake_token';
      if (key === 'TELEGRAM_CHAT_ID') return 'fake_chat_id';
      return null;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TelegramService,
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<TelegramService>(TelegramService);
    httpService = module.get<HttpService>(HttpService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should send notification via HttpService', async () => {
    const event: NotificationEvent = {
      id: '123-abc',
      type: 'user.created',
      payload: { id: 1 },
      createdAt: new Date('2023-01-01T00:00:00Z').toISOString(),
    };

    await service.sendNotification(event);

    expect(mockHttpService.post).toHaveBeenCalledWith(
      'https://api.telegram.org/botfake_token/sendMessage',
      expect.objectContaining({
        chat_id: 'fake_chat_id',
        parse_mode: 'HTML',
        text: expect.stringContaining('123-abc'),
      }),
    );
  });
});
