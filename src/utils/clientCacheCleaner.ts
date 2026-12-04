/**
 * Utilitário centralizado para limpeza de cache de todos os clientes.
 * Limpa caches de eventos, pedidos, ingressos, escalas, logs locais, sessionStorage e Cache Storage (PWA),
 * preservando credenciais de licença, sessão autenticada e vínculos de dispositivo.
 */

export const CLIENT_CACHE_EPOCH = '2026-12-03-sandy-ticketmaster-v3';
export const CLIENT_CACHE_EPOCH_KEY = 'vigarista_client_cache_epoch';
export const REMOTE_CACHE_EPOCH_KEY = 'vigarista_remote_cache_epoch';

const PRESERVED_AUTH_KEYS = new Set<string>([
  'tm_license_keys_v1',
  'tm_licensed_users_v1',
  'tm_active_client_session',
  'tm_security_unlocked_until',
  'tm_security_auth_user',
  'vigarista_hwid_token_v2',
  'vigarista_isolated_ip_v1',
  'tm_client_public_ip_v1',
  'tm_remember_me',
  'tm_remembered_username',
  'tm_prefill_license_key',
  'tm_security_brute_force_v1',
  CLIENT_CACHE_EPOCH_KEY,
  REMOTE_CACHE_EPOCH_KEY,
]);

export function clearAllClientCaches(): void {
  if (typeof window === 'undefined') return;

  // 1. Limpar todas as chaves em localStorage exceto chaves essenciais de autenticação/licença
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && !PRESERVED_AUTH_KEYS.has(key)) {
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach((key) => {
      try {
        window.localStorage.removeItem(key);
      } catch {}
    });
  } catch (err) {
    console.warn('[CacheCleaner] Erro ao limpar localStorage:', err);
  }

  // 2. Limpar sessionStorage
  try {
    window.sessionStorage.clear();
  } catch {}

  // 3. Limpar Cache Storage do navegador / Service Worker (PWA)
  try {
    if ('caches' in window && typeof window.caches.keys === 'function') {
      window.caches
        .keys()
        .then((cacheNames) =>
          Promise.all(cacheNames.map((name) => window.caches.delete(name)))
        )
        .catch(() => {});
    }
  } catch {}

  // 4. Notificar Service Worker ativo para descartar caches e atualizar
  try {
    if ('serviceWorker' in navigator) {
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_ALL_CACHES' });
      }
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((reg) => {
          reg.active?.postMessage({ type: 'CLEAR_ALL_CACHES' });
          reg.update().catch(() => {});
        });
      }).catch(() => {});
    }
  } catch {}
}

/**
 * Executa a limpeza automática de cache caso o cliente esteja com versão de cache antiga.
 * Deve rodar de forma síncrona antes da inicialização do React para que todos os estados iniciais
 * carreguem imediatamente os novos eventos, imagens e setores/valores.
 */
export function runClientCacheEpochCheck(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const currentEpoch = window.localStorage.getItem(CLIENT_CACHE_EPOCH_KEY);
    if (currentEpoch !== CLIENT_CACHE_EPOCH) {
      clearAllClientCaches();
      window.localStorage.setItem(CLIENT_CACHE_EPOCH_KEY, CLIENT_CACHE_EPOCH);
      return true;
    }
  } catch (err) {
    console.warn('[CacheCleaner] Erro ao verificar epoch do cache:', err);
  }

  return false;
}
