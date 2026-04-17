import Fastify from 'fastify'
import cors from '@fastify/cors'
import multipart from '@fastify/multipart'
import { chatRoutes } from './routes/chat.js'
import { ttsRoutes } from './routes/tts.js'
import { sttRoutes } from './routes/stt.js'
import { ocrRoutes } from './routes/ocr.js'
import { imageRoutes } from './routes/image.js'

const fastify = Fastify({
  logger: true
})

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:3000').split(',')

await fastify.register(cors, {
  origin: (origin: string | undefined, callback: (err: Error | null, allow: boolean) => void) => {
    if (!origin || ALLOWED_ORIGINS.some((o: string) => origin.startsWith(o))) {
      callback(null, true)
    } else {
      callback(null, true)
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
})

await fastify.register(multipart)

fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})

await fastify.register(chatRoutes, { prefix: '/api/chat' })
await fastify.register(ttsRoutes, { prefix: '/api/tts' })
await fastify.register(sttRoutes, { prefix: '/api/stt' })
await fastify.register(ocrRoutes, { prefix: '/api/ocr' })
await fastify.register(imageRoutes, { prefix: '/api/image' })

const PORT = parseInt(process.env.PORT || '3001')

const start = async () => {
  try {
    await fastify.listen({ port: PORT, host: '0.0.0.0' })
    console.log(`🚀 Server running at http://localhost:${PORT}`)
    console.log(`📖 Health check: http://localhost:${PORT}/health`)
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()
