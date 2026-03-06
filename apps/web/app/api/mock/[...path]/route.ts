import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db/client'
import { mockServers, requestLogs } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { fireWebhooks } from '@/lib/webhooks'

// ─── In-memory rate limiter (sliding window 100/min per IP+server) ────────────
const rateLimitMap = new Map<string, number[]>()

function checkRateLimit(ip: string, serverSlug: string): boolean {
  const key = `${ip}:${serverSlug}`
  const now = Date.now()
  const windowMs = 60_000
  const limit = 100

  const timestamps = (rateLimitMap.get(key) ?? []).filter((t) => now - t < windowMs)
  if (timestamps.length >= limit) return false

  timestamps.push(now)
  rateLimitMap.set(key, timestamps)
  return true
}

// ─── Path matching ─────────────────────────────────────────────────────────────
function matchPath(endpointPath: string, requestPath: string): boolean {
  const eParts = endpointPath.split('/')
  const rParts = requestPath.split('/')
  if (eParts.length !== rParts.length) return false
  return eParts.every((part, i) => part.startsWith(':') || part === rParts[i])
}

// ─── CORS headers ─────────────────────────────────────────────────────────────
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': '*',
}

// ─── Main handler ─────────────────────────────────────────────────────────────
async function handleMockRequest(req: NextRequest, pathSegments: string[]): Promise<NextResponse> {
  const startTime = Date.now()
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'

  // Extract server slug from header OR first path segment
  let serverSlug = req.headers.get('x-mockkit-server')
  let requestPath: string

  if (serverSlug) {
    requestPath = '/' + pathSegments.join('/')
  } else {
    serverSlug = pathSegments[0] ?? ''
    requestPath = '/' + pathSegments.slice(1).join('/')
  }

  if (!serverSlug) {
    return NextResponse.json(
      { error: 'Missing server slug. Use X-MockKit-Server header or include slug in path.' },
      { status: 400, headers: CORS_HEADERS }
    )
  }

  // Rate limit
  if (!checkRateLimit(ip, serverSlug)) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Max 100 requests/min per server.' },
      { status: 429, headers: CORS_HEADERS }
    )
  }

  const db = getDb()

  // Look up server by slug
  const server = await db.query.mockServers.findFirst({
    where: eq(mockServers.slug, serverSlug),
    with: { endpoints: true },
  })

  const method = req.method.toUpperCase()

  // Log helper
  const logRequest = async (responseStatus: number, endpointId: string | null) => {
    const responseTimeMs = Date.now() - startTime
    let requestBody: string | null = null
    try {
      if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
        requestBody = await req.text()
      }
    } catch {
      // ignore
    }

    const headers: Record<string, string> = {}
    req.headers.forEach((value, key) => {
      headers[key] = value
    })

    try {
      await db.insert(requestLogs).values({
        serverId: server!.id,
        endpointId,
        method,
        path: requestPath,
        requestHeaders: headers,
        requestBody,
        responseStatus,
        responseTimeMs,
        ip,
      })
    } catch {
      // Non-critical: don't fail request on logging error
    }
  }

  if (!server) {
    return NextResponse.json(
      { error: 'Server not found', serverSlug },
      { status: 404, headers: CORS_HEADERS }
    )
  }

  // Match endpoint: exact match first, then wildcard
  const allEndpoints = server.endpoints.filter((e) => e.method === method)

  let matched = allEndpoints.find((e) => e.path === requestPath)
  if (!matched) {
    matched = allEndpoints.find((e) => matchPath(e.path, requestPath))
  }

  if (!matched) {
    await logRequest(404, null)
    return NextResponse.json(
      { error: 'No endpoint matched', method, path: requestPath },
      { status: 404, headers: CORS_HEADERS }
    )
  }

  // Apply delay
  if (matched.delayMs > 0) {
    await new Promise<void>((resolve) => setTimeout(resolve, matched!.delayMs))
  }

  const responseTimeMs = Date.now() - startTime

  // Build response headers
  const responseHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...CORS_HEADERS,
    'X-MockKit-Latency': String(responseTimeMs),
  }

  // Merge endpoint custom headers
  const customHeaders = matched.responseHeaders as Record<string, string> | null
  if (customHeaders && typeof customHeaders === 'object') {
    for (const [k, v] of Object.entries(customHeaders)) {
      if (typeof v === 'string') responseHeaders[k] = v
    }
  }

  // Log and fire webhooks async
  const logEntry = db.insert(requestLogs).values({
    serverId: server.id,
    endpointId: matched.id,
    method,
    path: requestPath,
    requestHeaders: Object.fromEntries(req.headers.entries()),
    requestBody: null,
    responseStatus: matched.statusCode,
    responseTimeMs,
    ip,
  }).returning()

  logEntry.then((rows) => {
    if (rows[0]) {
      // Fire webhooks without blocking
      setImmediate(() => {
        fireWebhooks(server.id, rows[0]).catch(() => {})
      })
    }
  }).catch(() => {})

  const body = matched.responseBody !== null ? matched.responseBody : {}

  return new NextResponse(JSON.stringify(body), {
    status: matched.statusCode,
    headers: responseHeaders,
  })
}

// ─── Route exports for all HTTP methods ───────────────────────────────────────

type RouteParams = { params: Promise<{ path: string[] }> }

export async function GET(req: NextRequest, { params }: RouteParams) {
  const { path } = await params
  return handleMockRequest(req, path)
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  const { path } = await params
  return handleMockRequest(req, path)
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  const { path } = await params
  return handleMockRequest(req, path)
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  const { path } = await params
  return handleMockRequest(req, path)
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const { path } = await params
  return handleMockRequest(req, path)
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  })
}
