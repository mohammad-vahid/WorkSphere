import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateChatTables1797673699314 implements MigrationInterface {
  name = 'CreateChatTables1797673699314';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "messages" ("id" SERIAL NOT NULL, "conversation_id" integer NOT NULL, "sender_id" integer NOT NULL, "content" text NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "PK_18325f38ae6de43878487eff986" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."conversations_type_enum" AS ENUM('Direct', 'Group')`,
    );
    await queryRunner.query(
      `CREATE TABLE "conversations" ("id" SERIAL NOT NULL, "type" "public"."conversations_type_enum" NOT NULL, "name" character varying(100), "created_by_id" integer NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_ee34f4f7ced4ec8681f26bf04ef" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`
  ALTER TABLE "conversations"
  ADD CONSTRAINT "FK_conversations_created_by"
  FOREIGN KEY ("created_by_id")
  REFERENCES "employees"("id")
  ON DELETE RESTRICT
  ON UPDATE NO ACTION
`);
    await queryRunner.query(
      `CREATE TYPE "public"."conversation_members_role_enum" AS ENUM('Owner', 'Member')`,
    );
    await queryRunner.query(
      `CREATE TABLE "conversation_members" ("id" SERIAL NOT NULL, "conversation_id" integer NOT NULL, "employee_id" integer NOT NULL, "role" "public"."conversation_members_role_enum" NOT NULL DEFAULT 'Member', "joined_at" TIMESTAMP NOT NULL DEFAULT now(), "last_read_at" TIMESTAMP, CONSTRAINT "UQ_2b4a60ef58c1024e05938102d29" UNIQUE ("conversation_id", "employee_id"), CONSTRAINT "PK_33146a476696a973a14d931e675" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD CONSTRAINT "FK_3bc55a7c3f9ed54b520bb5cfe23" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD CONSTRAINT "FK_22133395bd13b970ccd0c34ab22" FOREIGN KEY ("sender_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversation_members" ADD CONSTRAINT "FK_36340a1704b039608e34244511f" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversation_members" ADD CONSTRAINT "FK_f2fbced1a104fb4fd0221c4d857" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "conversation_members" DROP CONSTRAINT "FK_f2fbced1a104fb4fd0221c4d857"`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversation_members" DROP CONSTRAINT "FK_36340a1704b039608e34244511f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" DROP CONSTRAINT "FK_22133395bd13b970ccd0c34ab22"`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" DROP CONSTRAINT "FK_3bc55a7c3f9ed54b520bb5cfe23"`,
    );
    await queryRunner.query(`DROP TABLE "conversation_members"`);
    await queryRunner.query(
      `DROP TYPE "public"."conversation_members_role_enum"`,
    );
 await queryRunner.query(`
  ALTER TABLE "conversations"
  DROP CONSTRAINT "FK_conversations_created_by"
`);
await queryRunner.query(`DROP TABLE "conversations"`);
    await queryRunner.query(`DROP TYPE "public"."conversations_type_enum"`);
    await queryRunner.query(`DROP TABLE "messages"`);
  }
}
