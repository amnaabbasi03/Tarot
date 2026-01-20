const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} = require('typeorm');

@Entity({ name: 'user_otp' })
class UserOTP {
  @PrimaryGeneratedColumn()
  id;

  @ManyToOne(() => require('./user.entity').User, (user) => user.userOtps)
  user;

  @Column({ type: 'varchar', length: 10, nullable: false })
  otp;

  @Column({ type: 'boolean', default: true })
  enable;

  @Column({ type: 'boolean', default: false })
  deleted;

  @Column({ type: 'boolean', default: false })
  used;

  @Column({ type: 'datetime', nullable: true })
  expiresAt;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;
}

module.exports = { UserOTP };
