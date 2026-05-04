import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsString } from 'class-validator';

export class SendEventDto {
  @ApiProperty({ example: 'user.registered', description: 'The type of the event' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ 
    example: { username: 'Ivan', email: 'ivan@example.com' },
    description: 'Any custom payload associated with the event',
  })
  @IsObject()
  @IsNotEmpty()
  payload: Record<string, unknown>;
}
