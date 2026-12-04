# API-CONTRATO: AquaRoutes

Versão 0.3

Base das rotas: `http://localhost:3000/api`. Todos os dados são em JSON.

---

## Histórico de versões

- **0.3**: alinhado com os dados de demonstração atuais (conferido em 04/12: id da coleta de exemplo, `idColeta` calculado, totais do painel). Ids de usuário numéricos (`1`, `2`, `3`), `tipoReservatorio` pode ser `null`, códigos de amostra e exemplos reais (sem o `AQR-20261207-P03-001` antigo), histórico no formato `{ codigoAmostra, eventos }` com nome do usuário e valores numéricos, e painel com exemplo real.
- **0.2**: ajustes para bater com os dados de demonstração (`dados-demo/`): ids de usuário numéricos, e-mail em minúsculas, campos extras em pontos (`codigoPonto`, `tipoReservatorio`, `idColeta`) e em coletas (localização do abastecimento), além da lista oficial de status de ponto.
- **0.1**: primeira versão do contrato.

---

## Como ler cada rota

- **Precisa de token:** quando está escrito "sim", a requisição precisa enviar o cabeçalho `Authorization: Bearer <token>`. O token é recebido no login (`POST /api/auth/login`). Sem ele, o servidor recusa a requisição.
- **Perfil gestor:** quando está escrito "perfil gestor", só o gestor pode usar a rota. Se um funcionário tentar, o servidor recusa, mesmo estando logado.
- **Campos opcionais:** campos marcados com "(opcional)" podem vir como `null` ou não vir na requisição.

---

## Saúde

### GET /api/saude

- **Precisa de token:** não
- **Envia:** nada
- **Recebe:** confirmação de que o servidor está no ar

```json
{ "ok": true }
```

---

## Login

### POST /api/auth/login

- **Precisa de token:** não
- **Envia:**

```json
{ "email": "ana@aquaroutes.demo", "senha": "ana123" }
```

- **Recebe:**

```json
{
  "token": "eyJhbGciOi...",
  "usuario": { "id": 1, "nome": "Ana", "perfil": "funcionario" }
}
```

- **id:** número inteiro, sequencial, igual ao `id` do banco.
- **Valores de `perfil`:** `funcionario` ou `gestor`.
- **E-mail:** o servidor converte para minúsculas antes de buscar.

---

## Pontos

Um ponto é um local de coleta (reservatório, rio, poço, escola etc.).

### Formato de um ponto

```json
{
  "id": "3",
  "codigoPonto": "P03",
  "nome": "Rio Piranhas",
  "tipoReservatorio": "Rio",
  "latitude": -5.72161,
  "longitude": -36.907307,
  "tipoAgua": "bruta",
  "referencia": "ponto de coleta de água bruta.",
  "status": "pendente",
  "idColeta": "01b844bc-d44e-57d2-9aca-5f8aaf87c9ad"
}
```

- **id:** identificador interno do ponto. É devolvido como texto, mesmo que o banco guarde número.
- **codigoPonto:** código curto do ponto (`P01` a `P11` nos dados demo). Pode ser `null` enquanto não for definido.
- **tipoReservatorio:** texto livre com o tipo do local (ex.: `Rio`, `Acude`, `Escola`). Pode ser `null` quando não se aplica (ex.: poço sem reservatório identificado).
- **tipoAgua:** `tratada`, `bruta` ou `poco`.
- **status:** `pendente`, `visitado_hoje` ou `atrasado`. Ver regra abaixo.
- **idColeta:** `idCelular` da última coleta feita nesse ponto, ou `null` se ainda não houve coleta. É calculado pelo servidor, não é guardado no ponto (por isso não aparece em `pontos.json`).

### Regra do status

O status é calculado a partir da última coleta do ponto, em relação ao dia atual:

- `visitado_hoje`: a última coleta foi hoje.
- `atrasado`: a última coleta foi há mais de 3 dias.
- `pendente`: qualquer outro caso, inclusive ponto sem coleta.

### GET /api/pontos

- **Precisa de token:** sim
- **Envia:** nada
- **Recebe:** lista de pontos, no formato acima

### GET /api/pontos/:id

- **Precisa de token:** sim
- **Envia:** `id` do ponto na URL (ex.: `3`)
- **Recebe:** um ponto, no formato acima
- **Erro:** `PONTO_NAO_EXISTE` (404) se o ponto não existir

### POST /api/pontos

- **Precisa de token:** sim
- **Envia:**

```json
{
  "nome": "Escola Exemplo",
  "tipoReservatorio": "Escola",
  "tipoAgua": "tratada",
  "latitude": -5.80,
  "longitude": -35.20,
  "referencia": "Ao lado da quadra"
}
```

- **Recebe:** o ponto criado, com `id` gerado pelo servidor, no formato de ponto acima. `status` começa como `pendente`, e `codigoPonto` começa como `null` até ser definido.

### GET /api/pontos/:id/coletas

- **Precisa de token:** sim
- **Envia:** `id` do ponto na URL (ex.: `3`)
- **Recebe:** lista das coletas desse ponto, no formato de coleta descrito abaixo

---

## Coletas

### Formato de uma coleta

```json
{
  "id": 24,
  "idCelular": "01b844bc-d44e-57d2-9aca-5f8aaf87c9ad",
  "codigoAmostra": "AQR-20261202-P03-001",
  "pontoId": "P03",
  "dataHora": "2026-12-02T11:00:00",
  "responsavel": "Ana",
  "tipoAgua": "bruta",
  "observacoes": "Coleta de rotina",
  "resultados": { "cloroResidual": 0.0, "ph": 7.0, "turbidez": 2.8, "temperatura": 26.6 },
  "municipioLocalidade": null,
  "sistemaAbastecimento": null,
  "setorAbastecimento": null,
  "endereco": null
}
```

- **id:** identificador interno da coleta, gerado pelo banco. Nos dados demo, depende da ordem de carga (`AQR-20261202-P03-001` recebe 24 se a carga seguir o `coletas.json`).
- **idCelular:** UUID gerado pelo celular no momento da coleta. Garante que a mesma coleta não seja gravada duas vezes.
- **pontoId:** `codigoPonto` do ponto onde a coleta foi feita (ex.: `P03`).
- **codigoAmostra:** código gerado pelo servidor, no formato `AQR-AAAAMMDD-PXX-NNN` (data da coleta, código do ponto e sequência do dia).
- **responsavel:** nome do usuário logado, preenchido pelo servidor.
- **resultados:** valores medidos. Cada campo pode ser `null` enquanto a análise não foi informada (amostra pendente).
- **municipioLocalidade, sistemaAbastecimento, setorAbastecimento, endereco** (opcional): dados de localização do abastecimento. Podem vir `null`.

### POST /api/coletas

- **Precisa de token:** sim
- **Envia:**

```json
{
  "idCelular": "b1c2d3e4-0000-4000-8000-000000000002",
  "pontoId": "P03",
  "dataHora": "2026-12-03T10:15:00",
  "tipoAgua": "bruta",
  "observacoes": "",
  "resultados": { "cloroResidual": 0.0, "ph": 7.0, "turbidez": 0.5, "temperatura": 25 }
}
```

- **Recebe:** a coleta criada, no formato acima. O `responsavel` é preenchido pelo servidor a partir do usuário logado, por isso não é enviado. O `codigoAmostra` é gerado pelo servidor.

---

## Amostras e histórico

### GET /api/amostras/:codigo

- **Precisa de token:** sim
- **Envia:** `codigo` da amostra na URL (ex.: `AQR-20261202-P03-001`)
- **Recebe:** a ficha da amostra, no formato de coleta descrito acima
- **Erro:** `AMOSTRA_NAO_EXISTE` (404) se o código não existir

### GET /api/amostras/:codigo/historico

- **Precisa de token:** sim
- **Envia:** `codigo` da amostra na URL (ex.: `AQR-20261202-P03-001`)
- **Recebe:** a linha do tempo da amostra, em ordem cronológica

```json
{
  "codigoAmostra": "AQR-20261202-P03-001",
  "eventos": [
    { "dataHora": "2026-12-02T11:00:00", "usuario": "Ana", "acao": "Coleta registrada", "campo": null, "valorAnterior": null, "valorNovo": null },
    { "dataHora": "2026-12-02T11:10:00", "usuario": "Ana", "acao": "Resultado de pH informado", "campo": "ph", "valorAnterior": null, "valorNovo": 7.0 }
  ]
}
```

- **usuario:** nome de quem fez a ação. O servidor converte o `usuarioId` guardado para o nome.
- **valorAnterior e valorNovo:** número para pH, cloro, turbidez e temperatura; texto para observações. `null` quando não se aplica (ex.: primeiro resultado informado).
- **Ações usadas:** `Coleta registrada`, `Resultado de pH informado`, `Resultado de cloro residual informado`, `Resultado de turbidez informado`, `Resultado de temperatura informado`, `Resultado de <campo> corrigido`, `Observação corrigida`, `Amostra enviada ao laboratório`, `Alerta de turbidez alta registrado`.

---

## Sincronização offline

### POST /api/sincronizar

- **Precisa de token:** sim
- **Envia:** lista de coletas feitas offline no celular, no mesmo formato de POST /api/coletas

```json
{
  "coletas": [
    {
      "idCelular": "b1c2d3e4-0000-4000-8000-000000000004",
      "pontoId": "P03",
      "dataHora": "2026-12-03T11:00:00",
      "tipoAgua": "bruta",
      "observacoes": "",
      "resultados": { "cloroResidual": 0.0, "ph": 7.2, "turbidez": 0.4, "temperatura": 24 }
    }
  ]
}
```

- **Recebe:** o resultado de cada coleta enviada

```json
{
  "aceitas": ["b1c2d3e4-0000-4000-8000-000000000004"],
  "ignoradas": [],
  "recusadas": [
    { "idCelular": "b1c2d3e4-0000-4000-8000-000000000003", "motivo": "PONTO_NAO_EXISTE" }
  ]
}
```

- **Regras:**
  - `aceitas`: coletas gravadas agora.
  - `ignoradas`: coletas que já existiam (mesmo `idCelular`). Não são duplicadas.
  - `recusadas`: coletas com problema, com o motivo (usa os mesmos códigos do catálogo de erros).
- **Erro de lista:** se `coletas` não for enviada, responde `LISTA_AUSENTE` (400).

---

## Painel do gestor

### GET /api/painel/indicadores

- **Precisa de token:** sim, perfil gestor
- **Envia:** nada
- **Recebe:** totais e listas para os cartões, gráficos e pendências. Os valores abaixo são um exemplo com os dados demo (04/12). `realizadas` = coletas com resultado informado; `pendentes` = coletas aguardando resultado.

```json
{
  "realizadas": 19,
  "pendentes": 6,
  "pontosAtivos": 11,
  "porDia": [
    { "data": "2026-12-02", "realizadas": 4, "pendentes": 2 }
  ],
  "pendencias": [
    { "pontoId": "P02", "nome": "Rio Apodi", "diasSemColeta": 4 }
  ]
}
```

- **pontosAtivos:** total de pontos cadastrados.
- **diasSemColeta:** dias entre a última coleta e hoje. `null` para ponto que nunca teve coleta.

---

## Mensagens de erro

Qualquer erro, em qualquer rota, devolve o mesmo formato:

```json
{ "codigo": "NOME_DO_ERRO", "erro": "mensagem para mostrar na tela" }
```

- **codigo:** nome fixo, usado pelo front-end para decidir o que fazer.
- **erro:** mensagem em português, pronta para mostrar para o usuário final.

### Erros de entrada (400)

| Código | Quando acontece | Mensagem |
|--------|-----------------|----------|
| `CAMPO_OBRIGATORIO` | Campo obrigatório ausente ou vazio | "Preencha o campo {campo}." |
| `VALOR_INVALIDO` | Campo com tipo ou formato errado (ex.: data inválida, latitude fora de -90 a 90) | "O campo {campo} está inválido." |
| `CORPO_INVALIDO` | JSON malformado na requisição | "Não foi possível ler os dados enviados." |
| `LISTA_AUSENTE` | Sincronização sem a lista `coletas` | "A lista de coletas não foi enviada." |

### Erros de login e permissão (401 e 403)

| Código | HTTP | Quando acontece | Mensagem |
|--------|------|-----------------|----------|
| `TOKEN_AUSENTE` | 401 | Rota com "Precisa de token" sem o cabeçalho `Authorization` | "Faça login para continuar." |
| `TOKEN_INVALIDO` | 401 | Token malformado, adulterado ou expirado | "Sessão expirada. Entre novamente." |
| `CREDENCIAIS_INVALIDAS` | 401 | E-mail ou senha incorretos no login | "E-mail ou senha incorretos." |
| `PERMISSAO_NEGADA` | 403 | Usuário logado, mas o perfil não pode usar a rota (ex.: funcionário no painel) | "Você não tem permissão para esta ação." |

### Erros de não encontrado (404)

| Código | Quando acontece | Mensagem |
|--------|-----------------|----------|
| `ROTA_NAO_EXISTE` | Endereço que não existe na API | "Rota não encontrada." |
| `PONTO_NAO_EXISTE` | Ponto informado (ex.: `P99`) não está cadastrado | "O ponto informado não existe." |
| `COLETA_NAO_EXISTE` | Coleta não encontrada | "Coleta não encontrada." |
| `AMOSTRA_NAO_EXISTE` | Código de amostra não encontrado | "Amostra não encontrada." |

### Erro interno (500)

| Código | Quando acontece | Mensagem |
|--------|-----------------|----------|
| `ERRO_INTERNO` | Falha inesperada no servidor | "Algo deu errado. Tente novamente." |

**Observação:** na sincronização, as coletas recusadas aparecem na lista `recusadas`, com o campo `motivo` usando os mesmos códigos desta tabela (ex.: `PONTO_NAO_EXISTE`). Não há erro HTTP para cada coleta individual.

**Detalhes técnicos:** o servidor registra o erro completo no terminal, para quem desenvolve. A tela recebe apenas o `codigo` e a `erro`.
