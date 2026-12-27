import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInteractions1798413649456 implements MigrationInterface {
  name = 'CreateInteractions1798413649456';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "interactions" ("id" SERIAL NOT NULL, "organizationId" integer NOT NULL, "customerId" integer NOT NULL, "createdById" integer NOT NULL, "type" character varying(20) NOT NULL, "description" text NOT NULL, "occurredAt" TIMESTAMP WITH TIME ZONE NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_interactions_type" CHECK ("type" IN ('call', 'meeting', 'email', 'note')), CONSTRAINT "PK_911b7416a6671b4148b18c18ecb" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_interactions_history" ON "interactions"  ("organizationId", "customerId", "occurredAt", "id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" ADD CONSTRAINT "UQ_customers_organization_id" UNIQUE ("organizationId", "id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "interactions" ADD CONSTRAINT "FK_interactions_customer" FOREIGN KEY ("customerId", "organizationId") REFERENCES "customers"("id","organizationId") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "interactions" ADD CONSTRAINT "FK_7b3aa0519a5668695f7246e44da" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "interactions" DROP CONSTRAINT "FK_7b3aa0519a5668695f7246e44da"`,
    );
    await queryRunner.query(
      `ALTER TABLE "interactions" DROP CONSTRAINT "FK_interactions_customer"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" DROP CONSTRAINT "UQ_customers_organization_id"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_interactions_history"`);
    await queryRunner.query(`DROP TABLE "interactions"`);
  }
}
