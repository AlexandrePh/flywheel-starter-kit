'use client'

import { useOrderStore } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle2, XCircle, Loader2, FileText } from 'lucide-react'

export function OrderDisplay() {
  const store = useOrderStore()

  const getStatusIcon = () => {
    switch (store.orderStatus) {
      case 'drafted':
        return <FileText className="h-5 w-5 text-blue-500" />
      case 'parsing':
        return <Loader2 className="h-5 w-5 text-yellow-500 animate-spin" />
      case 'parsed':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return null
    }
  }

  const getStatusText = () => {
    switch (store.orderStatus) {
      case 'drafted':
        return 'Order drafted, parsing in progress...'
      case 'parsing':
        return 'Parsing natural language text...'
      case 'parsed':
        return 'Order successfully parsed!'
      case 'failed':
        return `Parsing failed: ${store.errorReason || 'Unknown error'}`
      default:
        return 'Waiting for order...'
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        {getStatusIcon()}
        <span className="text-sm font-medium">{getStatusText()}</span>
      </div>

      {store.orderId && (
        <div className="text-sm space-y-1">
          <div>
            <span className="font-medium">Order ID:</span>{' '}
            <code className="bg-muted px-1 py-0.5 rounded">{store.orderId}</code>
          </div>
          <div>
            <span className="font-medium">Correlation ID:</span>{' '}
            <code className="bg-muted px-1 py-0.5 rounded">{store.correlationId}</code>
          </div>
        </div>
      )}

      {store.currentOrder && store.orderStatus === 'parsed' && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-4">Parsed Order</h3>

            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium">Tenant:</span>{' '}
                <span className="text-sm">{store.currentOrder.tenant}</span>
              </div>

              {store.currentOrder.buyer && (
                <div>
                  <span className="text-sm font-medium">Buyer:</span>{' '}
                  <span className="text-sm">
                    {store.currentOrder.buyer.name} (ID: {store.currentOrder.buyer.buyer_id})
                  </span>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium mb-2">Line Items:</h4>
                <div className="space-y-2">
                  {store.currentOrder.lines.map((line, index) => (
                    <div
                      key={index}
                      className="bg-muted p-3 rounded-md flex justify-between items-center"
                    >
                      <div>
                        <span className="font-medium">{line.sku}</span>
                        <span className="text-sm text-muted-foreground ml-2">
                          Qty: {line.qty}
                        </span>
                      </div>
                      {line.unit_price && (
                        <span className="text-sm">
                          {line.currency} {line.unit_price.toFixed(2)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {store.currentOrder.notes && (
                <div>
                  <span className="text-sm font-medium">Notes:</span>{' '}
                  <span className="text-sm">{store.currentOrder.notes}</span>
                </div>
              )}

              <div className="pt-4 border-t">
                <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto">
                  {JSON.stringify(store.currentOrder, null, 2)}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}