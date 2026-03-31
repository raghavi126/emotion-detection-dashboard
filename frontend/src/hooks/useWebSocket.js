import { useEffect, useRef, useState } from 'react'

export function useWebSocket(onMessage) {
  const [connected, setConnected] = useState(false)
  const clientRef = useRef(null)

  useEffect(() => {
    let stompClient = null

    const connect = async () => {
      try {
        const SockJS = (await import('sockjs-client')).default
        const { Client } = await import('@stomp/stompjs')

        stompClient = new Client({
          webSocketFactory: () => new SockJS('http://localhost:8080/ws', null, {
            transports: ['websocket', 'xhr-streaming', 'xhr-polling']
          }),
          reconnectDelay: 8000,
          connectionTimeout: 10000,
          onConnect: () => {
            setConnected(true)
            stompClient.subscribe('/topic/messages', (frame) => {
              try { onMessage(JSON.parse(frame.body)) }
              catch (e) {}
            })
          },
          onDisconnect: () => setConnected(false),
          onStompError: () => setConnected(false),
          onWebSocketError: () => setConnected(false),
          debug: () => {},
        })

        stompClient.activate()
        clientRef.current = stompClient
      } catch (e) {
        setConnected(false)
      }
    }

    const timer = setTimeout(connect, 2000)
    return () => {
      clearTimeout(timer)
      if (stompClient) stompClient.deactivate()
    }
  }, [])

  return { connected }
}