import express from 'express'
// Import prisma client default to avoid TS language-server mismatch in some editors
import pkg from '@prisma/client'
const { PrismaClient } = pkg as any
import { PrismaRoutesRepository } from './adapters/outbound/postgres/routesRepositoryPrisma'
import { GetRoutes } from './core/application/getRoutes'
import { SetBaseline } from './core/application/setBaseline'
import { createRoutesController } from './adapters/inbound/http/routesController'

const prisma: any = new PrismaClient()
// create an express app wired to prisma-backed repository
import { createPrismaBackedApp } from './app'

const app = createPrismaBackedApp(prisma)

const port = process.env.PORT ? Number(process.env.PORT) : 4000
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`)
})
