import express from 'express'
// Import prisma client default to avoid TS language-server mismatch in some editors
import pkg from '@prisma/client'
const { PrismaClient } = pkg as any
import { PrismaRoutesRepository } from './adapters/outbound/postgres/routesRepositoryPrisma'
import { GetRoutes } from './core/application/getRoutes'
import { SetBaseline } from './core/application/setBaseline'
import { createRoutesController } from './adapters/inbound/http/routesController'

const prisma: any = new PrismaClient()
const app = express()
app.use(express.json())
// Simple CORS for dev
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
    return res.sendStatus(200)
  }
  next()
})

app.get('/health', (_req, res) => res.json({ ok: true }))

// Wire hexagonal components
const repo = new PrismaRoutesRepository(prisma)
const getRoutes = new GetRoutes(repo)
const setBaseline = new SetBaseline(repo)
const routesController = createRoutesController(getRoutes, setBaseline)
app.use('/', routesController)

const port = process.env.PORT ? Number(process.env.PORT) : 4000
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`)
})
