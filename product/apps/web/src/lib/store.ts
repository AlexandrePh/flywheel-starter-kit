import { create } from 'zustand'
import type { OrderParsedPayload } from './schemas'

interface OrderState {
  currentOrder: OrderParsedPayload | null
  orderStatus: 'idle' | 'drafted' | 'parsing' | 'parsed' | 'failed'
  errorReason: string | null
  orderId: string | null
  correlationId: string | null
  setOrder: (order: OrderParsedPayload) => void
  setOrderStatus: (status: OrderState['orderStatus']) => void
  setError: (reason: string) => void
  setOrderIds: (orderId: string, correlationId: string) => void
  reset: () => void
}

export const useOrderStore = create<OrderState>((set) => ({
  currentOrder: null,
  orderStatus: 'idle',
  errorReason: null,
  orderId: null,
  correlationId: null,
  setOrder: (order) => set({ currentOrder: order, orderStatus: 'parsed', errorReason: null }),
  setOrderStatus: (status) => set({ orderStatus: status }),
  setError: (reason) => set({ errorReason: reason, orderStatus: 'failed' }),
  setOrderIds: (orderId, correlationId) => set({ orderId, correlationId }),
  reset: () => set({
    currentOrder: null,
    orderStatus: 'idle',
    errorReason: null,
    orderId: null,
    correlationId: null
  }),
}))