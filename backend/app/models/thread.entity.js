const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
} = require('typeorm');

@Entity({ name: 'threads' })
class Thread {
  @PrimaryGeneratedColumn()
  id;

  @ManyToOne(() => require('./user.entity').User, (user) => user.threads)
  user;

  @Column({ type: 'varchar', length: 500, nullable: true })
  title;

  @Column({ type: 'text', nullable: true })
  description;

  @OneToMany(
    () => require('./userQueryResponse.entity').UserQueryResponse,
    (userQueryResponse) => userQueryResponse.thread,
  )
  userQueryResponses;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;
}

module.exports = { Thread };
