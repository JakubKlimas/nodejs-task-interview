import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Image } from './image.entity';
import { StorageService } from '../storage/storage.service';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

type MulterFile = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size?: number;
  buffer: Buffer;
};

@Injectable()
export class ImagesService {
  constructor(
    @InjectRepository(Image)
    private readonly repo: Repository<Image>,
    private readonly storage: StorageService,
  ) {}

  async create(
    file: MulterFile,
    title: string,
    width?: number,
    height?: number,
  ) {
    if (!file) throw new BadRequestException('File is required');

    let imageBuffer = file.buffer;
    if (width || height) {
      const w = width || null;
      const h = height || null;
      imageBuffer = await sharp(imageBuffer)
        .resize(w, h, { fit: 'cover' })
        .toBuffer();
    }

    const key = `${uuidv4()}-${file.originalname}`;
    await this.storage.uploadBuffer(key, imageBuffer, file.mimetype);

    const url = this.storage.getPublicUrl(key);

    const metadata = await sharp(imageBuffer).metadata();

    const entity = this.repo.create({
      title,
      key,
      url,
      width: metadata.width ?? 0,
      height: metadata.height ?? 0,
    });

    return this.repo.save(entity);
  }

  async findAll(title?: string, page = 1, limit = 10) {
    const qb = this.repo.createQueryBuilder('image');
    if (title) qb.where('image.title ILIKE :title', { title: `%${title}%` });
    qb.orderBy('image.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(id: string) {
    return this.repo.findOneBy({ id });
  }
}
