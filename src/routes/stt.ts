import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { API_KEYS, NVIDIA_BASE_URL } from '../lib/nvidia.js'

export async function sttRoutes(fastify: FastifyInstance) {
  fastify.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!API_KEYS.whisper) {
      return reply.status(500).send({ error: 'STT API key not configured' })
    }

    try {
      const data = await request.file()

      if (!data) {
        return reply.status(400).send({ error: 'No audio file provided' })
      }

      const buffer = await data.toBuffer()
      const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer

      const formData = new FormData()
      const blob = new Blob([arrayBuffer], { type: data.mimetype })
      formData.append('file', blob as unknown as File, data.filename || 'audio.wav')
      formData.append('model', 'whisper-large-v3')

      const response = await fetch(`${NVIDIA_BASE_URL}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEYS.whisper}`,
        },
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        return reply.status(response.status).send({ error: errorData.message || `HTTP ${response.status}` })
      }

      const result = await response.json()
      return reply.send({ text: result.text })
    } catch (error) {
      console.error('STT error:', error)
      return reply.status(500).send({ error: error instanceof Error ? error.message : 'STT failed' })
    }
  })
}
