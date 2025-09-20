import { createClient, RedisClientType } from 'redis'

let redisClient: RedisClientType | null = null

export async function getRedisClient(): Promise<RedisClientType> {
  if (!redisClient) {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    }) as RedisClientType

    redisClient.on('error', (err) => console.error('Redis Client Error', err))

    await redisClient.connect()
  }

  return redisClient
}