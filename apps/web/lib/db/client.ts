import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

let client: ReturnType<typeof drizzle<typeof schema>>

export function getDb() {
  if (!client) {
    const conn = postgres(process.env.DATABASE_URL!)
    client = drizzle(conn, { schema })
  }
  return client
}
