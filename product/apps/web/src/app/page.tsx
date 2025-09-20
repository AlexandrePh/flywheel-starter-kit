import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Home() {
  return (
    <main className="container mx-auto p-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Sharpi Orders</CardTitle>
          <CardDescription>
            Natural language order processing system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Create orders using natural language. The system will parse your text and
              convert it into a structured order format.
            </p>
            <Link href="/orders/new">
              <Button>Create New Order</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}