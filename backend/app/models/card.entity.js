const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} = require('typeorm');

@Entity({ name: 'cards' })
class Card {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 200, nullable: false })
  name;

  @Column({ type: 'varchar', length: 100, nullable: false })
  shortName;

  @Column({ type: 'int', nullable: false })
  value;

  @Column({ type: 'varchar', length: 50, nullable: false })
  suit;

  @Column({ type: 'varchar', length: 50, nullable: false })
  type;

  @Column({ type: 'text', nullable: true })
  meaningUp;

  @Column({ type: 'text', nullable: true })
  meaningRev;

  @Column({ type: 'text', nullable: true })
  desc;

  @Column({ type: 'text', nullable: true })
  image;

  @Column({ type: 'boolean', default: true })
  enable;

  @Column({ type: 'boolean', default: false })
  deleted;

  @Column({ type: 'varchar', length: 100, nullable: false, default: 'SYSTEM' })
  createdBy;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;
}

module.exports = { Card };
