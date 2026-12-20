import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBookmarksTable1797757509117 implements MigrationInterface {
  name = 'CreateBookmarksTable1797757509117';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "bookmarks" (
        "id" SERIAL NOT NULL,
        "employee_id" integer NOT NULL,
        "task_id" integer,
        "project_id" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_bookmark_employee_project"
          UNIQUE ("employee_id", "project_id"),
        CONSTRAINT "UQ_bookmark_employee_task"
          UNIQUE ("employee_id", "task_id"),
        CONSTRAINT "CHK_bookmark_one_target"
          CHECK (
            (task_id IS NOT NULL AND project_id IS NULL)
            OR
            (task_id IS NULL AND project_id IS NOT NULL)
          ),
        CONSTRAINT "PK_7f976ef6cecd37a53bd11685f32"
          PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "bookmarks"
      ADD CONSTRAINT "FK_e78c1f1e54f00358412f3537412"
      FOREIGN KEY ("employee_id")
      REFERENCES "employees"("id")
      ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "bookmarks"
      ADD CONSTRAINT "FK_144583d52714fbb47f21998a36e"
      FOREIGN KEY ("task_id")
      REFERENCES "tasks"("id")
      ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "bookmarks"
      ADD CONSTRAINT "FK_08fe563025ee9e71463320d6ec7"
      FOREIGN KEY ("project_id")
      REFERENCES "projects"("id")
      ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "bookmarks"
      DROP CONSTRAINT "FK_08fe563025ee9e71463320d6ec7"
    `);

    await queryRunner.query(`
      ALTER TABLE "bookmarks"
      DROP CONSTRAINT "FK_144583d52714fbb47f21998a36e"
    `);

    await queryRunner.query(`
      ALTER TABLE "bookmarks"
      DROP CONSTRAINT "FK_e78c1f1e54f00358412f3537412"
    `);

    await queryRunner.query(`DROP TABLE "bookmarks"`);
  }
}
