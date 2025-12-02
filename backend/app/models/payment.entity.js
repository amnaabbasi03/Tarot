const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} = require('typeorm');
const { User } = require('./user.entity');

@Entity({ name: 'payments' })
class Payment {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'int', nullable: false })
  userId;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user;

  @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
  checkoutSessionId;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  amount;

  @Column({ type: 'varchar', length: 10, nullable: false, default: 'usd' })
  currency;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: false,
    default: 'pending',
  })
  status; // pending, success, failed, refunded

  @Column({ type: 'varchar', length: 50, nullable: true })
  paymentStatus; // Stripe payment_status field

  @Column({ type: 'varchar', length: 255, nullable: true })
  paymentIntentId;

  @Column({ type: 'varchar', length: 255, nullable: true })
  customerEmail;

  @Column({ type: 'varchar', length: 255, nullable: true })
  customerName;

  @Column({ type: 'text', nullable: true })
  description;

  @Column({ type: 'json', nullable: true })
  metadata;

  @Column({ type: 'boolean', default: false })
  processed;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;
}

module.exports = { Payment };
