import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNotesTable1797755454962 implements MigrationInterface {
  name = 'CreateNotesTable1797755454962';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "notes" (
        "id" SERIAL NOT NULL,
        "title" character varying(200) NOT NULL,
        "content" text NOT NULL,
        "employee_id" integer NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        CONSTRAINT "PK_af6206538ea96c4e77e9f400c3d"
        PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "notes"
      ADD CONSTRAINT "FK_bca2d79bf2f318aa6008c590c44"
      FOREIGN KEY ("employee_id")
      REFERENCES "employees"("id")
      ON DELETE RESTRICT
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "notes"
      DROP CONSTRAINT "FK_bca2d79bf2f318aa6008c590c44"
    `);

    await queryRunner.query(`DROP TABLE "notes"`);
  }
}
