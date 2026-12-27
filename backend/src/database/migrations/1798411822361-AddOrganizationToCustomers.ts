import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrganizationToCustomers1798411822361 implements MigrationInterface {
  name = 'AddOrganizationToCustomers1798411822361';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Adding a NOT NULL column fails when the table already has rows. So: add
    // it empty, move existing customers to a demo organization, then require it.
    await queryRunner.query(
      `ALTER TABLE "customers" ADD "organizationId" integer`,
    );
    await queryRunner.query(
      `INSERT INTO "organizations" ("name") SELECT 'Demo Company' WHERE EXISTS (SELECT 1 FROM "customers") ON CONFLICT ("name") DO NOTHING`,
    );
    await queryRunner.query(
      `UPDATE "customers" SET "organizationId" = (SELECT "id" FROM "organizations" WHERE "name" = 'Demo Company')`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" ALTER COLUMN "organizationId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" DROP CONSTRAINT "UQ_8536b8b85c06969f84f0c098b03"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" ADD CONSTRAINT "UQ_customers_organization_email" UNIQUE ("organizationId", "email")`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" ADD CONSTRAINT "FK_fac3145c49520eae6248715b26b" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "customers" DROP CONSTRAINT "FK_fac3145c49520eae6248715b26b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" DROP CONSTRAINT "UQ_customers_organization_email"`,
    );
    // Fails if two organizations share a customer email: resolve those first
    await queryRunner.query(
      `ALTER TABLE "customers" ADD CONSTRAINT "UQ_8536b8b85c06969f84f0c098b03" UNIQUE ("email")`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" DROP COLUMN "organizationId"`,
    );
  }
}
