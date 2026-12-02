import { useEffect } from "react"

const baseURL = process.env.NEXT_PUBLIC_WS_URL

export function useLiveUpdates(onMessage: Function) {
  useEffect(() => {
    let active = true
    let ws: WebSocket
    let retryTimeout: ReturnType<typeof setTimeout>

    function connect() {
      ws = new WebSocket(baseURL + "/ws/connect")
      ws.onmessage = () => onMessage()
      ws.onclose = () => {
        if (active) {
          retryTimeout = setTimeout(connect, 1000)
        }
      }
    }

    connect()

    return () => {
      active = false
      clearTimeout(retryTimeout)
      ws.onclose = null
      ws.close()
    }
  }, [])
}
