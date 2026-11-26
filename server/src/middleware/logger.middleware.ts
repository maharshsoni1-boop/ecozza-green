import { Request, Response, NextFunction } from 'express'

/**
 * Logs incoming HTTP requests with method, URL, status code, and duration.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = performance.now()

  res.on('finish', () => {
    const durationMs = (performance.now() - start).toFixed(1)
    const timestamp = new Date().toISOString()
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${durationMs}ms`)
  })

  next()
}
