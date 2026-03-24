# Backend Autêntica Fashion

Backend em Node.js + Express + MySQL, organizado para usar com o front Vite da loja.

## O que já atende
- login de admin
- cadastro/login de cliente
- cliente logado (`/api/customers/me`)
- endereços do cliente
- pedidos do cliente e do admin
- CRUD de produtos com SKU
- CRUD de cupons
- cálculo simples de frete
- upload de imagem em modo simples

## Subir localmente
1. Copie `.env.example` para `.env`
2. Rode o SQL em `sql/schema.sql`
3. Instale dependências: `npm install`
4. Inicie: `npm start`

## Deploy na Render
- Build command: `npm install`
- Start command: `npm start`
- Root directory: a raiz deste backend

## Front
No front, configure:

```env
VITE_API_BASE_URL=https://seu-backend.onrender.com
```
