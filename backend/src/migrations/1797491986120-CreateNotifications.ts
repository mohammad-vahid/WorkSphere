
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNotifications1797491986120
  implements MigrationInterface
{
  name = 'CreateNotifications1797491986120';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "notifications" (
        "id" SERIAL NOT NULL,
        "employee_id" integer NOT NULL,
        "title" character varying(200) NOT NULL,
        "message" text NOT NULL,
        "type" character varying(50) NOT NULL,
        "is_read" boolean NOT NULL DEFAULT false,
        "read_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a"
        PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "notifications"
      ADD CONSTRAINT "FK_d59afae1b9c6b8d9a17548e014f"
      FOREIGN KEY ("employee_id")
      REFERENCES "employees"("id")
      ON DELETE RESTRICT
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "notifications"
      DROP CONSTRAINT "FK_d59afae1b9c6b8d9a17548e014f"
    `);

    await queryRunner.query(`
      DROP TABLE "notifications"
    `);
  }
}
