import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTaskChecklists1798000000000
  implements MigrationInterface
{
  name = 'CreateTaskChecklists1798000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "task_checklists" (
        "id" SERIAL NOT NULL,
        "task_id" integer NOT NULL,
        "title" character varying(200) NOT NULL,
        "isCompleted" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_task_checklists"
          PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "task_checklists"
      ADD CONSTRAINT "FK_task_checklists_task"
      FOREIGN KEY ("task_id")
      REFERENCES "tasks"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "task_checklists"
      DROP CONSTRAINT "FK_task_checklists_task"
    `);

    await queryRunner.query(`
      DROP TABLE "task_checklists"
    `);
  }
}