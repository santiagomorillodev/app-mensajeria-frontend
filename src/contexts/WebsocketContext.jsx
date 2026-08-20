import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from './TokenContext';

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {
  const { userId } = useAuth();
  const ws = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  const [isConnected, setIsConnected] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [incomingMessage, setIncomingMessage] = useState(null);

  const connectWebSocket = useCallback(() => {
    if (!userId) return;

    // Limpiar temporizador previo de reconexión si existe
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    const WS_URL = `wss://app-mensajeria-backend.onrender.com/api/v1/ws/user/${userId}`;
    // const WS_URL = `ws://10.0.2.2:8000/api/v1/ws/user/${userId}`;
    console.log('🔌 Conectando WS:', WS_URL);

    const socket = new WebSocket(WS_URL);
    ws.current = socket;

    socket.onopen = () => {
      console.log('✅ WEBSOCKET CONECTADO');
      setIsConnected(true);
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('📩 EVENTO WS:', data.type);

        if (data.type === 'conversation_sync' || data.type === 'conversation_update') {
          setConversations(data.conversations || []);
          return;
        }

        if (data.type === 'new_message') {
          setIncomingMessage(data.message);
          return;
        }

        if (data.type === 'error') {
          console.error('❌ ERROR WS DESDE SERVER:', data.message);
          return;
        }
      } catch (error) {
        console.error('❌ Error parseando JSON de WS:', error);
      }
    };

    socket.onerror = (error) => {
      // En React Native, el evento de error no entrega detalles por privacidad/seguridad del motor JS
      console.warn('⚠️ Error de conexión en WebSocket (Servidor apagado o inalcanzable)');
      setIsConnected(false);
    };

    socket.onclose = (event) => {
      console.log(
        `🔴 WEBSOCKET CERRADO (Código: ${event.code}, Razón: ${event.reason || 'Sin razón'})`
      );
      setIsConnected(false);

      // Reintentar conexión automáticamente tras 5 segundos (Ideal para Cold Starts de Render)
      reconnectTimeoutRef.current = setTimeout(() => {
        console.log('🔄 Reintentando conexión WebSocket...');
        connectWebSocket();
      }, 5000);
    };
  }, [userId]);

  useEffect(() => {
    connectWebSocket();

    return () => {
      console.log('🧹 Limpiando WebSocket y reconexiones');
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (ws.current) {
        // 1000 = Cierre normal
        ws.current.close(1000, 'Component unmounted');
        ws.current = null;
      }
      setIsConnected(false);
    };
  }, [connectWebSocket]);

  const sendMessage = useCallback((conversationId, recipientId, content) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      console.warn('⚠️ No se puede enviar: WebSocket desconectado');
      return false;
    }

    const payload = {
      type: 'send_message',
      conversation_id: conversationId,
      recipient_id: recipientId,
      content: content,
    };

    ws.current.send(JSON.stringify(payload));
    return true;
  }, []);

  const markMessagesAsRead = useCallback((conversationId) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      console.warn('⚠️ No se puede marcar como leído: WebSocket desconectado');
      return false;
    }

    const payload = {
      type: 'mark_messages_read',
      conversation_id: conversationId,
    };

    ws.current.send(JSON.stringify(payload));
    return true;
  }, []);

  return (
    <WebSocketContext.Provider
      value={{
        isConnected,
        conversations,
        incomingMessage,
        sendMessage,
        markMessagesAsRead,
      }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);
