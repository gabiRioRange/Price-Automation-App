class WebSocketService {
  constructor() {
    this.ws = null;
    this.listeners = new Set();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
  }

  connect() {
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('✅ WebSocket conectado');
        this.reconnectAttempts = 0;
        // Enviar ping inicial
        this.send({ type: 'ping' });
        // Subscribe para updates
        this.send({ type: 'subscribe_updates' });
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('📩 Mensagem recebida:', data);
          this.listeners.forEach(callback => {
            try {
              callback(data);
            } catch (error) {
              console.error('Erro ao processar callback:', error);
            }
          });
        } catch (error) {
          console.error('Erro ao parsear mensagem WebSocket:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ Erro WebSocket:', error);
      };

      this.ws.onclose = () => {
        console.log('🔌 WebSocket desconectado');
        this.attemptReconnect();
      };
    } catch (error) {
      console.error('Erro ao conectar WebSocket:', error);
      this.attemptReconnect();
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      console.log(`⏳ Reconectando em ${delay}ms (tentativa ${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      setTimeout(() => this.connect(), delay);
    } else {
      console.error('❌ Falha ao reconectar WebSocket após múltiplas tentativas');
    }
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  send(data) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('⚠️ WebSocket não está conectado');
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.listeners.clear();
    }
  }

  isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN;
  }
}

export const wsService = new WebSocketService();

export function useWebSocket() {
  // Simple hook-like facade without React dependency to satisfy import
  // Consumers can call connect once and read isConnected via service
  if (!wsService.ws) {
    wsService.connect();
  }
  return {
    isConnected: wsService.isConnected(),
    subscribe: (cb) => wsService.subscribe(cb),
    send: (data) => wsService.send(data),
    disconnect: () => wsService.disconnect(),
  };
}
