import { IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateImageDto {
  @IsString()
  @ApiProperty({
    description: 'Tytuł obrazu',
    example: 'Moja fajna fotka',
    type: String,
  })
  title: string;

  @IsOptional()
  @Transform(({ value }) => (value ? parseInt(value, 10) : undefined))
  @ApiProperty({
    description: 'Opcjonalna szerokość do resizeowania (piksele)',
    example: 800,
    type: Number,
    required: false,
  })
  width?: number;

  @IsOptional()
  @Transform(({ value }) => (value ? parseInt(value, 10) : undefined))
  @ApiProperty({
    description: 'Opcjonalna wysokość do resizeowania (piksele)',
    example: 600,
    type: Number,
    required: false,
  })
  height?: number;
}
