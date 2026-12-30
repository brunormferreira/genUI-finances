type ErrorShape = {
  status?: unknown;
  name?: unknown;
  code?: unknown;
};

function asErrorShape(error: unknown): ErrorShape | null {
  return typeof error === 'object' && error !== null ? (error as ErrorShape) : null;
}

/**
 * Traduz erros do SDK/HTTP da Groq em mensagens amigáveis para o usuário final.
 * Nunca repassa a mensagem crua da API (pode vazar detalhes internos).
 */
export function mapGroqError(error: unknown): string {
  const shape = asErrorShape(error);
  const status = typeof shape?.status === 'number' ? shape.status : undefined;
  const name = typeof shape?.name === 'string' ? shape.name : '';
  const code = typeof shape?.code === 'string' ? shape.code : '';

  if (name === 'APIConnectionTimeoutError' || code === 'ETIMEDOUT' || name === 'AbortError') {
    return 'A Groq demorou demais para responder. Tente novamente em instantes.';
  }

  if (name === 'APIConnectionError' || code === 'ECONNREFUSED' || code === 'ENOTFOUND') {
    return 'Não foi possível conectar à Groq. Verifique sua conexão e tente novamente.';
  }

  if (status === 401 || status === 403) {
    return 'Chave da Groq inválida ou sem permissão. Verifique GROQ_API_KEY no .env.local.';
  }

  if (status === 404) {
    return 'O modelo configurado não está disponível na Groq. Verifique GROQ_MODEL.';
  }

  if (status === 429) {
    return 'Muitas requisições para a Groq. Aguarde alguns segundos e tente novamente.';
  }

  if (status === 400) {
    return 'A Groq rejeitou a requisição. Verifique se o GROQ_MODEL é compatível com Structured Outputs.';
  }

  if (status !== undefined && status >= 500) {
    return 'A Groq está indisponível no momento. Tente novamente em instantes.';
  }

  return 'Não foi possível gerar a interface agora. Tente novamente.';
}
