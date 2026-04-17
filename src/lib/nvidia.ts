const NVIDIA_BASE_URL = 'https://integrate.api.nvidia.com/v1'

export const API_KEYS = {
  flux: process.env.NVIDIA_FLUX_KEY || '',
  magpieTts: process.env.NVIDIA_MAGPIE_TTS_KEY || '',
  llama: process.env.NVIDIA_LLAMA_KEY || '',
  minimax: process.env.NVIDIA_MINIMAX_KEY || '',
  gptoss: process.env.NVIDIA_GPTOSS_KEY || '',
  nemo: process.env.NVIDIA_NEMO_KEY || '',
  whisper: process.env.NVIDIA_WHISPER_KEY || '',
}

export const MODELS = {
  llama: 'meta/llama-3.3-70b-instruct',
  minimax: 'minimaxai/minimax-m2.5',
  gptoss: 'openai/gpt-oss-120b',
  flux: 'black-forest-labs/flux.2-klein-4b',
}

export { NVIDIA_BASE_URL }
