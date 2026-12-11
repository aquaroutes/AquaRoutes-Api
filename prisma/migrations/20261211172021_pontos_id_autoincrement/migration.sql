-- AlterTable
CREATE SEQUENCE pontos_id_seq;
ALTER TABLE "pontos" ALTER COLUMN "id" SET DEFAULT nextval('pontos_id_seq');
ALTER SEQUENCE pontos_id_seq OWNED BY "pontos"."id";
