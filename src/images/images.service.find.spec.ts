import 'reflect-metadata';
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('./image.entity', () => ({ Image: class Image {} }));

import { ImagesService } from './images.service';

describe('ImagesService - findAll & findOne (unit)', () => {
  let service: ImagesService;
  let mockRepo: any;
  let mockStorage: any;

  beforeEach(() => {
    const qb: any = {
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn(async () => [[{ id: '1', title: 'a' }], 1]),
    };

    mockRepo = {
      createQueryBuilder: vi.fn(() => qb),
      findOneBy: vi.fn(async (q: any) => ({ id: q.id, title: 'found' })),
    };

    mockStorage = {
      uploadBuffer: vi.fn(async () => {}),
      getPublicUrl: vi.fn(
        (key: string) => `http://localhost:9000/images/${key}`,
      ),
    };

    service = new ImagesService(mockRepo as any, mockStorage as any);
  });

  it('findAll should return items with pagination and total', async () => {
    const res = await service.findAll('term', 2, 5);
    expect(mockRepo.createQueryBuilder).toHaveBeenCalled();
    expect(res).toHaveProperty('items');
    expect(res).toHaveProperty('total', 1);
    expect(res).toHaveProperty('page', 2);
    expect(res).toHaveProperty('limit', 5);
  });

  it('findOne should return a single image by id', async () => {
    const res = await service.findOne('abc-123');
    expect(mockRepo.findOneBy).toHaveBeenCalledWith({ id: 'abc-123' });
    expect(res).toHaveProperty('id', 'abc-123');
    expect(res).toHaveProperty('title', 'found');
  });
});
