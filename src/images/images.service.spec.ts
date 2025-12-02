import 'reflect-metadata';
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('sharp', () => {
  return {
    default: (input: any) => ({
      resize: (w?: number | null, h?: number | null, opts?: any) => ({
        toBuffer: async () => input,
      }),
      metadata: async () => ({ width: 100, height: 100 }),
    }),
  };
});

vi.mock('uuid', () => ({ v4: () => 'fixed-uuid' }));

vi.mock('./image.entity', () => ({ Image: class Image {} }));

import { ImagesService } from './images.service';

describe('ImagesService (unit)', () => {
  let service: ImagesService;
  let mockRepo: any;
  let mockStorage: any;

  beforeEach(() => {
    mockRepo = {
      create: vi.fn((data: any) => ({ ...data })),
      save: vi.fn(async (entity: any) => ({
        id: 'fixed-uuid',
        ...entity,
        createdAt: new Date(),
      })),
    };

    mockStorage = {
      uploadBuffer: vi.fn(async () => {}),
      getPublicUrl: vi.fn(
        (key: string) => `http://localhost:9000/images/${key}`,
      ),
    };

    service = new ImagesService(mockRepo as any, mockStorage as any);
  });

  it('should create image, upload to storage and save metadata', async () => {
    const file = {
      fieldname: 'file',
      originalname: 'photo.jpg',
      encoding: '7bit',
      mimetype: 'image/jpeg',
      buffer: Buffer.from('abc'),
    } as any;

    const result = await service.create(file, 'My title');

    expect(mockStorage.uploadBuffer).toHaveBeenCalled();
    const [key, bufferArg, contentType] =
      mockStorage.uploadBuffer.mock.calls[0];
    expect(typeof key).toBe('string');
    expect(key).toContain('images/');
    expect(bufferArg).toBeInstanceOf(Buffer);
    expect(contentType).toBe('image/jpeg');

    expect(mockRepo.save).toHaveBeenCalled();
    expect(result).toHaveProperty('id', 'fixed-uuid');
    expect(result).toHaveProperty('title', 'My title');
    expect(result).toHaveProperty('url');
    expect(result).toHaveProperty('width');
    expect(result).toHaveProperty('height');
  });
});
