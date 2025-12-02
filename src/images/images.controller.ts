import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Body,
  Get,
  Query,
  Param,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiQuery,
  ApiParam,
  ApiOkResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';

type MulterFile = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size?: number;
  buffer: Buffer;
};
import { ImagesService } from './images.service';
import { CreateImageDto } from './dto/create-image.dto';

@Controller('images')
@ApiTags('Images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Wgraj nowy obraz',
    description: 'Wgrywanie obrazu z opcjonalnym resizeowaniem',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'title'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Plik obrazu (JPG, PNG, WebP itp.)',
        },
        title: {
          type: 'string',
          example: 'Moje zdjecie',
          description: 'Tytuł obrazu',
        },
        width: {
          type: 'number',
          example: 800,
          description: 'Opcjonalna szerokość do resizeowania (piksele)',
        },
        height: {
          type: 'number',
          example: 600,
          description: 'Opcjonalna wysokość do resizeowania (piksele)',
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Obraz został pomyślnie wgrany',
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          format: 'uuid',
          example: '550e8400-e29b-41d4-a716-446655440000',
        },
        title: { type: 'string', example: 'Moje zdjecie' },
        key: {
          type: 'string',
          example: 'images/550e8400-e29b-41d4-a716-446655440000-photo.jpg',
        },
        url: {
          type: 'string',
          example:
            'http://localhost:9000/images/images/550e8400-e29b-41d4-a716-446655440000-photo.jpg',
        },
        width: { type: 'number', example: 800 },
        height: { type: 'number', example: 600 },
        createdAt: {
          type: 'string',
          format: 'date-time',
          example: '2025-11-27T10:30:00.000Z',
        },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Brak pliku lub dane są niepoprawne' })
  async create(@UploadedFile() file: MulterFile, @Body() body: CreateImageDto) {
    const width = body.width ? Number(body.width) : undefined;
    const height = body.height ? Number(body.height) : undefined;
    return this.imagesService.create(file, body.title, width, height);
  }

  @Get()
  @ApiOperation({
    summary: 'Pobierz listę obrazów',
    description: 'Pobieranie listy obrazów z paginacją i filtrowaniem',
  })
  @ApiQuery({
    name: 'title',
    required: false,
    type: String,
    description: 'Filtruj po tytule (case-insensitive)',
    example: 'fotka',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Numer strony (domyślnie 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Ilość wyników na stronę (domyślnie 10)',
    example: 10,
  })
  @ApiOkResponse({
    description: 'Lista obrazów',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              title: { type: 'string' },
              key: { type: 'string' },
              url: { type: 'string' },
              width: { type: 'number' },
              height: { type: 'number' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          },
        },
        total: { type: 'number', description: 'Całkowita liczba obrazów' },
        page: { type: 'number', description: 'Bieżąca strona' },
        limit: { type: 'number', description: 'Limit wyników na stronę' },
      },
    },
  })
  async findAll(
    @Query('title') title?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.imagesService.findAll(title, Number(page), Number(limit));
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Pobierz szczegóły obrazu',
    description: 'Pobranie szczegółowych informacji o konkretnym obrazie',
  })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID obrazu',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiOkResponse({
    description: 'Szczegóły obrazu',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        title: { type: 'string' },
        key: { type: 'string' },
        url: { type: 'string' },
        width: { type: 'number' },
        height: { type: 'number' },
        createdAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Obraz nie znaleziony' })
  async findOne(@Param('id') id: string) {
    return this.imagesService.findOne(id);
  }
}
