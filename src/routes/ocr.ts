import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { API_KEYS, NVIDIA_BASE_URL } from '../lib/nvidia.js'

interface OCRRequest {
  imageBase64: string
}

export async function ocrRoutes(fastify: FastifyInstance) {
  fastify.post('/', async (request: FastifyRequest<{ Body: OCRRequest }>, reply: FastifyReply) => {
    const { imageBase64 } = request.body

    if (!imageBase64) {
      return reply.status(400).send({ error: 'imageBase64 is required' })
    }

    if (!API_KEYS.nemo) {
      return reply.status(500).send({ error: 'OCR API key not configured' })
    }

    try {
      const response = await fetch(`${NVIDIA_BASE_URL}/cv/nvidia/nemoretriever-ocr-v1`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEYS.nemo}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: [
            {
              type: 'image_url',
              url: `data:image/png;base64,${imageBase64}`,
            },
          ],
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        return reply.status(response.status).send({ error: errorData.message || `HTTP ${response.status}` })
      }

      const data = await response.json()
      const text = data.outputs?.[0]?.text || data.text || ''
      return reply.send({ text })
    } catch (error) {
      console.error('OCR error:', error)
      return reply.status(500).send({ error: error instanceof Error ? error.message : 'OCR failed' })
    }
  })
}
