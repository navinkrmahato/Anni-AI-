import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { OpenAI } from 'openai'
import { API_KEYS, MODELS, NVIDIA_BASE_URL } from '../lib/nvidia.js'

const MODEL_CONFIG = {
  llama: { temperature: 0.2, top_p: 0.7 },
  minimax: { temperature: 1, top_p: 0.95 },
  gptoss: { temperature: 1, top_p: 0.95 },
}

interface ChatRequest {
  model: 'llama' | 'minimax' | 'gptoss'
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>
}

export async function chatRoutes(fastify: FastifyInstance) {
  fastify.post('/', async (request: FastifyRequest<{ Body: ChatRequest }>, reply: FastifyReply) => {
    const { model, messages } = request.body

    if (!model || !messages || !API_KEYS[model]) {
      return reply.status(400).send({ error: 'Invalid model or missing API key' })
    }

    const config = MODEL_CONFIG[model] || MODEL_CONFIG.minimax

    try {
      const client = new OpenAI({
        baseURL: NVIDIA_BASE_URL,
        apiKey: API_KEYS[model],
      })

      const stream = await client.chat.completions.create({
        model: MODELS[model],
        messages: messages as OpenAI.Chat.ChatCompletionMessage[],
        temperature: config.temperature,
        top_p: config.top_p,
        max_tokens: 4096,
        stream: true,
      })

      const raw = reply.raw as unknown as {
        setHeader: (key: string, value: string) => void
        write: (data: string) => boolean
        end: () => void
      }
      raw.setHeader('Content-Type', 'text/event-stream')
      raw.setHeader('Cache-Control', 'no-cache')
      raw.setHeader('Connection', 'keep-alive')

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta
        if (delta?.content) {
          raw.write(`data: ${JSON.stringify({ content: delta.content, done: false })}\n\n`)
        }
        if (chunk.choices[0]?.finish_reason === 'stop') {
          raw.write(`data: ${JSON.stringify({ content: '', done: true })}\n\n`)
        }
      }

      raw.end()
    } catch (error) {
      console.error('Chat error:', error)
      return reply.status(500).send({ error: error instanceof Error ? error.message : 'Chat failed' })
    }
  })
}
