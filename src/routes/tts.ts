import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { API_KEYS, NVIDIA_BASE_URL } from '../lib/nvidia.js'

interface TTSRequest {
  text: string
  voice?: string
}

export async function ttsRoutes(fastify: FastifyInstance) {
  fastify.post('/', async (request: FastifyRequest<{ Body: TTSRequest }>, reply: FastifyReply) => {
    const { text, voice } = request.body

    if (!text) {
      return reply.status(400).send({ error: 'Text is required' })
    }

    if (!API_KEYS.magpieTts) {
      return reply.status(500).send({ error: 'TTS API key not configured' })
    }

    try {
      const response = await fetch(`${NVIDIA_BASE_URL}/cv/nvidia/magpie-tts-multilingual`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEYS.magpieTts}`,
          'Accept': 'audio/wav',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice: voice || 'default',
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        return reply.status(response.status).send({ error: errorData.message || `HTTP ${response.status}` })
      }

      const audioBuffer = await response.arrayBuffer()
      
      reply.header('Content-Type', 'audio/wav')
      reply.header('Content-Disposition', 'attachment; filename="audio.wav"')
      reply.send(Buffer.from(audioBuffer))
    } catch (error) {
      console.error('TTS error:', error)
      return reply.status(500).send({ error: error instanceof Error ? error.message : 'TTS failed' })
    }
  })
}
