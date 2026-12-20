
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTaskCommentsAndActivities1797485182376
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "task_activities" (
        "id" SERIAL NOT NULL,
        "task_id" integer NOT NULL,
        "employee_id" integer,
        "action" character varying(100) NOT NULL,
        "details" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_b7b39b92ce3a5cd42cf81a0dd3a"
          PRIMARY KEY ("id"),
        CONSTRAINT "FK_6c16dbc1f4693fc90f1a7f87a96"
          FOREIGN KEY ("task_id")
          REFERENCES "tasks"("id")
          ON DELETE RESTRICT,
        CONSTRAINT "FK_74e79d0f5d07e3fd296d7229425"
          FOREIGN KEY ("employee_id")
          REFERENCES "employees"("id")
          ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "task_comments" (
        "id" SERIAL NOT NULL,
        "task_id" integer NOT NULL,
        "employee_id" integer NOT NULL,
        "content" text NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        CONSTRAINT "PK_83b99b0b03db29d4cafcb579b77"
          PRIMARY KEY ("id"),
        CONSTRAINT "FK_ba9e465cfc707006e60aae59946"
          FOREIGN KEY ("task_id")
          REFERENCES "tasks"("id")
          ON DELETE RESTRICT,
        CONSTRAINT "FK_1134cc7673177730db374aafeab"
          FOREIGN KEY ("employee_id")
          REFERENCES "employees"("id")
          ON DELETE RESTRICT
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "task_comments"`);
    await queryRunner.query(`DROP TABLE "task_activities"`);
  }
}
