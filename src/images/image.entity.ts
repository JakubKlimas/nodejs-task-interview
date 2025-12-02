import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class Image {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  key: string;

  @Column()
  url: string;

  @Column('int')
  width: number;

  @Column('int')
  height: number;

  @CreateDateColumn()
  createdAt: Date;
}
