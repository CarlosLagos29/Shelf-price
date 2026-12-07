This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Estructura del proyecto

> **Plan inicial, sujeto a cambios.** Es la estructura a la que apunta el proyecto hoy; algunas carpetas todavía no existen y puede cambiar durante el desarrollo.

```
.
├── .github/workflows/ci.yml        # CI: lint, format:check y build
├── docker/
│   └── clear-db.sql                # vacía las tablas (task clear:db)
├── prisma/
│   ├── schema/                     # schema dividido: un archivo por modelo
│   │   ├── schema.prisma           # generator + datasource
│   │   ├── user.prisma             # User + enum Role
│   │   ├── product.prisma
│   │   ├── sale.prisma             # Sale + enum SaleStatus
│   │   └── sale-item.prisma
│   ├── migrations/                 # historial de cambios de la base
│   └── seed.ts                     # datos demo (sin usuarios)
├── public/                         # estáticos servidos tal cual
│   ├── favicon.ico
│   ├── images/                     # imágenes, logos e íconos
│   └── fonts/                      # fuentes propias (next/font/local)
├── src/
│   ├── proxy.ts                    # redirige a /login si no hay sesión (solo UX). Next lo exige acá
│   ├── app/                        # solo rutas: archivos finos que importan de front/ y server/
│   │   ├── layout.tsx              # layout raíz, importa los estilos globales
│   │   ├── login/page.tsx
│   │   ├── (app)/                  # grupo protegido: el layout valida la sesión
│   │   │   ├── layout.tsx          # header y nav según el rol
│   │   │   ├── page.tsx            # redirige según el rol
│   │   │   ├── precios/page.tsx
│   │   │   ├── venta/page.tsx
│   │   │   ├── mis-ventas/page.tsx
│   │   │   └── admin/              # solo OWNER
│   │   │       ├── productos/page.tsx
│   │   │       └── ventas/page.tsx
│   │   └── api/                    # descargas de Excel (re-exportan handlers de server/)
│   │       ├── products/export/route.ts
│   │       ├── products/template/route.ts
│   │       └── sales/export/route.ts
│   ├── front/                      # todo lo visual
│   │   ├── components/ui/          # Button, Input, Dialog, Table... (+ .module.scss)
│   │   ├── views/                  # una pantalla por ruta (LoginView, PricesView, SaleView...)
│   │   ├── hooks/
│   │   ├── types/                  # tipos usados solo en el front
│   │   └── styles/
│   │       ├── _variables.scss     # tokens: colores, tipografía, espaciado
│   │       ├── _mixins.scss        # mq, focus-ring, visually-hidden
│   │       ├── _reset.scss
│   │       └── globals.scss
│   ├── server/                     # solo servidor: todo importa server-only
│   │   ├── db/prisma.ts            # cliente Prisma (adapter-pg local, Neon en prod)
│   │   ├── env.ts                  # validación de variables de entorno con zod
│   │   ├── auth/                   # session, password, guards, action de login
│   │   ├── products/               # actions, queries
│   │   ├── sales/                  # actions, queries, handler de export
│   │   ├── excel/                  # armado y lectura de archivos con ExcelJS
│   │   └── types/                  # tipos usados solo en el servidor
│   ├── common/                     # usado en front y server: nada de server-only ni Prisma
│   │   ├── schemas/                # zod: validan el form y la action con el mismo schema
│   │   ├── money.ts                # formatARS
│   │   ├── dates.ts                # hora AR <-> UTC
│   │   └── types/                  # tipos que cruzan cliente y servidor (ActionResult, CatalogItem...)
│   └── generated/prisma/           # cliente Prisma generado (ignorado por git)
├── .env.example                    # plantilla de variables de entorno
├── .nvmrc                          # Node 24
├── Dockerfile                      # imagen de desarrollo (next dev)
├── docker-compose.yml              # postgres + app
├── Taskfile.yml                    # task start, stop, logs, clear:db...
├── next.config.ts
├── prisma.config.ts                # config del CLI de Prisma (migraciones)
├── eslint.config.mjs
├── .prettierrc
└── tsconfig.json
```
