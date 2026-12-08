-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT NOT NULL,
    "perfil" TEXT NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pontos" (
    "id" INTEGER NOT NULL,
    "codigo_ponto" TEXT,
    "nome" TEXT NOT NULL,
    "tipo_reservatorio" TEXT,
    "tipo_agua" TEXT NOT NULL,
    "latitude" DECIMAL(10,7) NOT NULL,
    "longitude" DECIMAL(10,7) NOT NULL,
    "referencia" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pendente',

    CONSTRAINT "pontos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coletas" (
    "id" SERIAL NOT NULL,
    "id_celular" UUID NOT NULL,
    "codigo_amostra" TEXT NOT NULL,
    "ponto_codigo" TEXT NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "data_hora" TIMESTAMP(6) NOT NULL,
    "tipo_agua" TEXT NOT NULL,
    "observacoes" TEXT,
    "cloro_residual" DECIMAL(6,2),
    "ph" DECIMAL(4,2),
    "turbidez" DECIMAL(8,2),
    "temperatura" DECIMAL(5,2),
    "municipio_localidade" TEXT,
    "sistema_abastecimento" TEXT,
    "setor_abastecimento" TEXT,
    "endereco" TEXT,

    CONSTRAINT "coletas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historico" (
    "id" SERIAL NOT NULL,
    "codigo_amostra" TEXT NOT NULL,
    "data_hora" TIMESTAMP(6) NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "acao" TEXT NOT NULL,
    "campo" TEXT,
    "valor_anterior" TEXT,
    "valor_novo" TEXT,

    CONSTRAINT "historico_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "pontos_codigo_ponto_key" ON "pontos"("codigo_ponto");

-- CreateIndex
CREATE UNIQUE INDEX "coletas_id_celular_key" ON "coletas"("id_celular");

-- CreateIndex
CREATE UNIQUE INDEX "coletas_codigo_amostra_key" ON "coletas"("codigo_amostra");

-- CreateIndex
CREATE INDEX "idx_coletas_ponto" ON "coletas"("ponto_codigo", "data_hora");

-- CreateIndex
CREATE INDEX "idx_historico_amostra" ON "historico"("codigo_amostra", "data_hora");

-- AddForeignKey
ALTER TABLE "coletas" ADD CONSTRAINT "coletas_ponto_codigo_fkey" FOREIGN KEY ("ponto_codigo") REFERENCES "pontos"("codigo_ponto") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "coletas" ADD CONSTRAINT "coletas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "historico" ADD CONSTRAINT "historico_codigo_amostra_fkey" FOREIGN KEY ("codigo_amostra") REFERENCES "coletas"("codigo_amostra") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "historico" ADD CONSTRAINT "historico_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
