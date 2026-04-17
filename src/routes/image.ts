import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { API_KEYS, NVIDIA_BASE_URL } from '../lib/nvidia.js'

interface ImageRequest {
  prompt: string
  width: number
  height: number
  seed: number
  steps: number
}

export async function imageRoutes(fastify: FastifyInstance) {
  fastify.post('/', async (request: FastifyRequest<{ Body: ImageRequest }>, reply: FastifyReply) => {
    const { prompt, width, height, seed, steps } = request.body

    if (!prompt) {
      return reply.status(400).send({ error: 'Prompt is required' })
    }

    if (!API_KEYS.flux) {
      return reply.status(500).send({ error: 'Image generation API key not configured' })
    }

    try {
      const response = await fetch(`${NVIDIA_BASE_URL}/genai/black-forest-labs/flux.2-klein-4b`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEYS.flux}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          width: width || 512,
          height: height || 512,
          seed: seed || Math.floor(Math.random() * 1000000),
          steps: steps || 20,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        return reply.status(response.status).send({ error: errorData.message || `HTTP ${response.status}` })
      }

      const data = await response.json()
      const image = data.image || data.images?.[0]?.url
      return reply.send({ image })
    } catch (error) {
      console.error('Image generation error:', error)
      return reply.status(500).send({ error: error instanceof Error ? error.message : 'Image generation failed' })
    }
  })
}
