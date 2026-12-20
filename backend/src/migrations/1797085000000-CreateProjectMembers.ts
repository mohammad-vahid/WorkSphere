
import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProjectMembers1797085000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "project_members" (
        "id" SERIAL PRIMARY KEY,
        "project_id" INTEGER NOT NULL,
        "employee_id" INTEGER NOT NULL,
        "deletedAt" TIMESTAMP NULL,

        CONSTRAINT "FK_project_members_project"
          FOREIGN KEY ("project_id")
          REFERENCES "projects"("id")
          ON DELETE CASCADE,

        CONSTRAINT "FK_project_members_employee"
          FOREIGN KEY ("employee_id")
          REFERENCES "employees"("id")
          ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_project_members_active_unique"
      ON "project_members" ("project_id", "employee_id")
      WHERE "deletedAt" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE "project_members"
    `);
  }
}
