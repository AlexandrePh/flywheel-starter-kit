'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { useOrderStore } from '@/lib/store'
import { OrderDisplay } from '@/components/order-display'
import { Loader2 } from 'lucide-react'

const formSchema = z.object({
  tenant: z.string().min(1, 'Tenant is required'),
  text: z.string().min(1, 'Order text is required'),
})

type FormData = z.infer<typeof formSchema>

export default function NewOrderPage() {
  const router = useRouter()
  const store = useOrderStore()
  const [isStreaming, setIsStreaming] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tenant: 'acme',
      text: '',
    },
  })

  const createOrderMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Failed to create order')
      }

      return response.json()
    },
    onSuccess: (data) => {
      store.setOrderIds(data.order_id, data.correlation_id)
      store.setOrderStatus('drafted')
      startSSEStream(data.order_id)
    },
    onError: (error) => {
      console.error('Error creating order:', error)
      store.setError('Failed to create order')
    },
  })

  const startSSEStream = (orderId: string) => {
    setIsStreaming(true)
    const eventSource = new EventSource(`/api/orders/stream?order_id=${orderId}`)

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data)

      if (data.status === 'parsed' && data.order) {
        store.setOrder(data.order)
        store.setOrderStatus('parsed')
        eventSource.close()
        setIsStreaming(false)
      } else if (data.status === 'failed') {
        store.setError(data.reason || 'Parsing failed')
        eventSource.close()
        setIsStreaming(false)
      } else if (data.status === 'timeout') {
        store.setError('Timeout waiting for parsing')
        eventSource.close()
        setIsStreaming(false)
      }
    }

    eventSource.onerror = (error) => {
      console.error('SSE error:', error)
      store.setError('Connection lost')
      eventSource.close()
      setIsStreaming(false)
    }

    return () => {
      eventSource.close()
    }
  }

  const onSubmit = (data: FormData) => {
    store.reset()
    createOrderMutation.mutate(data)
  }

  const isLoading = createOrderMutation.isPending || isStreaming

  return (
    <main className="container mx-auto p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Create New Order</CardTitle>
            <CardDescription>
              Enter your order in natural language. For example: "3x SKU123 and 2x SKU456 for buyer 456"
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Tenant
                </label>
                <input
                  {...register('tenant')}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="acme"
                />
                {errors.tenant && (
                  <p className="text-red-500 text-sm mt-1">{errors.tenant.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Order Text
                </label>
                <Textarea
                  {...register('text')}
                  rows={4}
                  placeholder="Enter your order in natural language..."
                />
                {errors.text && (
                  <p className="text-red-500 text-sm mt-1">{errors.text.message}</p>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Processing...' : 'Submit Order'}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {store.orderStatus !== 'idle' && (
          <Card>
            <CardHeader>
              <CardTitle>Order Status</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderDisplay />
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}