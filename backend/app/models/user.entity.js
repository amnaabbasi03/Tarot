const {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  BeforeUpdate,
  OneToMany,
} = require('typeorm');
const { Role } = require('./role.entity');
const { UserQueryResponse } = require('./userQueryResponse.entity');
const { Thread } = require('./thread.entity');
const bcrypt = require('bcrypt');

@Entity({ name: 'users' })
class User {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 100, nullable: true, unique: true })
  userName;

  @Column({ type: 'varchar', length: 100, nullable: false })
  firstName;

  @Column({ type: 'varchar', length: 100, nullable: false })
  lastName;

  @Column({ type: 'varchar', length: 50, nullable: false, unique: true })
  email;

  @Column({ type: 'varchar', length: 100, nullable: true, select: false })
  password;

  @Column({ type: 'boolean', default: true })
  enable;

  @Column({ type: 'boolean', default: false })
  deleted;

  @Column({ type: 'varchar', length: 100, nullable: true })
  phone;

  @Column({ type: 'varchar', length: 20, nullable: true })
  status;

  @ManyToMany(() => Role, (role) => role.users)
  roles;

  @OneToMany(
    () => UserQueryResponse,
    (userQueryResponse) => userQueryResponse.user,
  )
  userQueryResponses;

  @OneToMany(() => Thread, (thread) => thread.user)
  threads;

  @OneToMany(
    () => require('./userOtp.entity').UserOTP,
    (userOtp) => userOtp.user,
  )
  userOtps;

  @CreateDateColumn()
  createdAt;

  @UpdateDateColumn()
  updatedAt;

  @Column({ type: 'int', nullable: true })
  apiLimit;

  @Column({ type: 'varchar', length: 128, nullable: true, unique: true })
  firebaseUid;

  @Column({ type: 'varchar', length: 128, nullable: true })
  stripeCustomerId;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }
}

module.exports = { User };
