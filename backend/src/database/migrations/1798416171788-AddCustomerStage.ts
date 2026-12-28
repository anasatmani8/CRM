import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCustomerStage1798416171788 implements MigrationInterface {
  name = 'AddCustomerStage1798416171788';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "customer_stage_changes" ("id" SERIAL NOT NULL, "organizationId" integer NOT NULL, "customerId" integer NOT NULL, "changedById" integer NOT NULL, "fromStage" character varying(20) NOT NULL, "toStage" character varying(20) NOT NULL, "changedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_b967a965bef4587ab6df7195898" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_customer_stage_changes_history" ON "customer_stage_changes"  ("organizationId", "customerId", "changedAt") `,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" ADD "stage" character varying(20) NOT NULL DEFAULT 'lead'`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" ADD CONSTRAINT "CHK_customers_stage" CHECK ("stage" IN ('lead', 'contacted', 'proposal', 'won', 'lost'))`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_stage_changes" ADD CONSTRAINT "FK_customer_stage_changes_customer" FOREIGN KEY ("customerId", "organizationId") REFERENCES "customers"("id","organizationId") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_stage_changes" ADD CONSTRAINT "FK_ad6687d9576822a4c3fc03ddcf8" FOREIGN KEY ("changedById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "customer_stage_changes" DROP CONSTRAINT "FK_ad6687d9576822a4c3fc03ddcf8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customer_stage_changes" DROP CONSTRAINT "FK_customer_stage_changes_customer"`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" DROP CONSTRAINT "CHK_customers_stage"`,
    );
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "stage"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_customer_stage_changes_history"`,
    );
    await queryRunner.query(`DROP TABLE "customer_stage_changes"`);
  }
}
