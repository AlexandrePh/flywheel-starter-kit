import { NextRequest } from 'next/server'
import { getRedisClient } from '@/lib/redis'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const orderId = searchParams.get('order_id')

  if (!orderId) {
    return new Response('Missing order_id parameter', { status: 400 })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      const redis = await getRedisClient()
      const streamKey = `orders.status:${orderId}`
      let lastId = '$'

      const sendEvent = (data: any) => {
        const message = `data: ${JSON.stringify(data)}\n\n`
        controller.enqueue(encoder.encode(message))
      }

      sendEvent({ status: 'connected' })

      const pollInterval = setInterval(async () => {
        try {
          const messages = await redis.xRead(
            { key: streamKey, id: lastId },
            { COUNT: 10, BLOCK: 1000 }
          )

          if (messages && messages.length > 0) {
            for (const streamData of messages) {
              for (const message of streamData.messages) {
                lastId = message.id
                const data = message.message

                const status = data.status
                let eventData: any = { status }

                if (status === 'parsed' && data.order) {
                  eventData.order = JSON.parse(data.order)
                } else if (status === 'failed' && data.reason) {
                  eventData.reason = data.reason
                }

                sendEvent(eventData)

                if (status === 'parsed' || status === 'failed') {
                  clearInterval(pollInterval)
                  controller.close()
                  return
                }
              }
            }
          }
        } catch (error) {
          console.error('SSE stream error:', error)
          clearInterval(pollInterval)
          controller.error(error)
        }
      }, 100)

      setTimeout(() => {
        clearInterval(pollInterval)
        sendEvent({ status: 'timeout' })
        controller.close()
      }, 60000)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}