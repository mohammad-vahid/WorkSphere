import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateInvitations1797661395851 implements MigrationInterface {
    name = 'CreateInvitations1797661395851'

    public async up(queryRunner: QueryRunner): Promise<void> {
               await queryRunner.query(`CREATE TABLE "invitations" ("id" SERIAL NOT NULL, "email" character varying(150) NOT NULL, "token_hash" character varying(64) NOT NULL, "expires_at" TIMESTAMP NOT NULL, "accepted_at" TIMESTAMP, "revoked_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "created_by_id" integer, CONSTRAINT "PK_5dec98cfdfd562e4ad3648bbb07" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_invitations_pending_email" ON "invitations"  ("email") WHERE "accepted_at" IS NULL AND "revoked_at" IS NULL`);
        await queryRunner.query(`ALTER TABLE "invitations" ADD CONSTRAINT "FK_504adeb0e31e50792c33aced772" FOREIGN KEY ("created_by_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
           }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "invitations" DROP CONSTRAINT "FK_504adeb0e31e50792c33aced772"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_invitations_pending_email"`);
        await queryRunner.query(`DROP TABLE "invitations"`);
       }

}
