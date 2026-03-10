# Orders API

API RESTful para gerenciamento de pedidos, desenvolvida com **Node.js**, **Express** e **PostgreSQL**.

---

## Tecnologias

- **Node.js** + **Express** — servidor HTTP
- **PostgreSQL** — banco de dados relacional
- **JWT (jsonwebtoken)** — autenticação via token
- **bcryptjs** — hash de senha
- **Swagger (swagger-jsdoc + swagger-ui-express)** — documentação interativa
- **Docker Compose** — provisionamento do banco de dados

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) v18+
- [Docker](https://www.docker.com/) + Docker Compose

---

## Instalação e Execução

### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
cd orders-api
```

### 2. Configure as variáveis de ambiente

Crie e edite o `.env` conforme necessário:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5433
DB_USER=admin
DB_PASSWORD=admin123
DB_NAME=ordersdb
JWT_SECRET=sua_chave_secreta_jwt_super_segura_aqui
JWT_EXPIRES_IN=1h
ADMIN_USER=admin
ADMIN_PASSWORD=admin123
```

### 3. Suba o banco de dados

```bash
docker-compose up -d
```

### 4. Instale as dependências

```bash
npm install
```

### 5. Inicie o servidor

```bash
npm run dev
```

O servidor estará disponível em `http://localhost:3000`.

---

## Documentação Swagger

Acesse a documentação interativa em:

```
http://localhost:3000/api-docs
```

---

## Autenticação

Todos os endpoints de pedido requerem um token JWT no header:

```
Authorization: Bearer <token>
```

Para obter o token, faça login:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

Resposta:

```json
{
  "message": "Login realizado com sucesso.",
  "token": "<jwt-token>",
  "expiresIn": "1h"
}
```

---

## Endpoints

### Autenticação

| Método | URL           | Descrição                     |
| ------ | ------------- | ----------------------------- |
| POST   | `/auth/login` | Autentica e retorna token JWT |

---

### Pedidos

| Método | URL                    | Auth | Descrição                |
| ------ | ---------------------- | ---- | ------------------------ |
| POST   | `/order`               | Sim  | Cria um novo pedido      |
| GET    | `/order/list`          | Sim  | Lista todos os pedidos   |
| GET    | `/order/:numeroPedido` | Sim  | Busca pedido pelo número |
| PUT    | `/order/:numeroPedido` | Sim  | Atualiza um pedido       |
| DELETE | `/order/:numeroPedido` | Sim  | Deleta um pedido         |

```

### Armazenamento no Banco (após mapeamento)

Os campos são transformados antes de persistir:

| Campo recebido           | Campo armazenado    |
| ------------------------ | ------------------- |
| `numeroPedido`           | `orderId`           |
| `valorTotal`             | `value`             |
| `dataCriacao`            | `creationDate`      |
| `items[].idItem`         | `items[].productId` |
| `items[].quantidadeItem` | `items[].quantity`  |
| `items[].valorItem`      | `items[].price`     |


---

## Respostas HTTP

| Código | Descrição                                            |
| ------ | ---------------------------------------------------- |
| 200    | Sucesso                                              |
| 201    | Recurso criado                                       |
| 400    | Dados inválidos / JSON malformado                    |
| 401    | Não autorizado (token ausente, inválido ou expirado) |
| 404    | Pedido não encontrado                                |
| 409    | Conflito (número de pedido já existe)                |
| 500    | Erro interno do servidor                             |

---

## Schema do Banco de Dados

### Tabela `Order`

| Coluna         | Tipo                     | Descrição        |
| -------------- | ------------------------ | ---------------- |
| `orderId`      | VARCHAR(150) PK          | Número do pedido |
| `value`        | NUMERIC(15,2)            | Valor total      |
| `creationDate` | TIMESTAMP WITH TIME ZONE | Data de criação  |

### Tabela `Items`

| Coluna      | Tipo            | Descrição            |
| ----------- | --------------- | -------------------- |
| `id`        | SERIAL PK       | ID interno           |
| `orderId`   | VARCHAR(150) FK | Referência ao pedido |
| `productId` | INTEGER         | ID do produto        |
| `quantity`  | INTEGER         | Quantidade           |
| `price`     | NUMERIC(15,2)   | Preço unitário       |

> Os itens são deletados automaticamente quando o pedido é removido (`ON DELETE CASCADE`).
```
