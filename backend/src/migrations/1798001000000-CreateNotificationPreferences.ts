import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNotificationPreferences1798001000000
  implements MigrationInterface
{
  name = 'CreateNotificationPreferences1798001000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "notification_preferences" (
        "id" SERIAL NOT NULL,
        "employee_id" integer NOT NULL,
        "task_assignments" boolean NOT NULL DEFAULT true,
        "task_updates" boolean NOT NULL DEFAULT true,
        "project_updates" boolean NOT NULL DEFAULT true,
        "comments_and_messages" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_notification_preferences"
          PRIMARY KEY ("id"),
        CONSTRAINT "UQ_notification_preferences_employee"
          UNIQUE ("employee_id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "notification_preferences"
      ADD CONSTRAINT "FK_notification_preferences_employee"
      FOREIGN KEY ("employee_id")
      REFERENCES "employees"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "notification_preferences"
      DROP CONSTRAINT "FK_notification_preferences_employee"
    `);

    await queryRunner.query(`
      DROP TABLE "notification_preferences"
    `);
  }
}