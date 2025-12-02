import { Module, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ImagesModule } from './images/images.module';
import { Image } from './images/image.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbConfig = {
          type: 'postgres' as const,
          host: config.get('POSTGRES_HOST', 'localhost'),
          port: parseInt(config.get('POSTGRES_PORT', '5666'), 10),
          username: config.get('POSTGRES_USER', 'postgres'),
          password: config.get('POSTGRES_PASSWORD', 'postgres'),
          database: config.get('POSTGRES_DB', 'image_api'),
          entities: [Image],
          synchronize: true,
        };

        Logger.log(
          `TypeORM connecting to ${dbConfig.host}:${dbConfig.port} database=${dbConfig.database} user=${dbConfig.username}`,
        );

        return dbConfig;
      },
    }),
    TypeOrmModule.forFeature([Image]),
    ImagesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
