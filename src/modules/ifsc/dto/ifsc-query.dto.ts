import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, Matches, Length } from 'class-validator';

export class IfscQueryDto {
  @ApiProperty({
    example: 'HDFC0CAGSBK',
    description: 'IFSC code (11 characters)',
    minLength: 11,
    maxLength: 11
  })
  @IsString()
  @IsNotEmpty({ message: 'IFSC code is required' })
  @Length(11, 11, { message: 'IFSC code must be exactly 11 characters long' })
  @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, {
    message: 'Invalid IFSC code format. Format should be: ABCD0123456'
  })
  ifsc: string;
}