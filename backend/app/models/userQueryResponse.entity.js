const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} = require('typeorm');

@Entity()
class UserQueryResponse {
  @PrimaryGeneratedColumn()
  id;

  @ManyToOne(
    () => require('./user.entity').User,
    (user) => user.userQueryResponses,
  )
  user;

  @ManyToOne(
    () => require('./thread.entity').Thread,
    (thread) => thread.userQueryResponses,
    { nullable: true },
  )
  thread;

  @Column({ type: 'text' })
  query;

  @Column({ type: 'varchar', length: 500 })
  cardName;

  @Column({ type: 'varchar', length: 500 })
  cardMeaningUp;

  @Column({ type: 'varchar', length: 500 })
  cardMeaningDown;

  @Column({ type: 'varchar', length: 500 })
  cardDescription;

  @Column({ type: 'varchar', length: 500 })
  cardDirection;

  @Column({ type: 'varchar', length: 500 })
  sessionId;

  @Column({ type: 'json', nullable: true })
  response;

  @Column({ type: 'json', nullable: true })
  usage;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  questionCost;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;
}

module.exports = { UserQueryResponse };
