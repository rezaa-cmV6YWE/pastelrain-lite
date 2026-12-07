import { createServerFn } from '@tanstack/react-start'
import { setResponseHeader } from '@tanstack/react-start/server'
import { env } from 'cloudflare:workers'
import { z } from 'zod'

import {
  ChunithmProfileResponseSchema,
  ChunithmRatingResponseSchema,
  ErrorResponseSchema,
  LoginResponseSchema,
  MaimaiProfileResponseSchema,
  MaimaiRatingResponseSchema,
} from './performai.schemas'
import type {
  ChunithmData,
  ChunithmProfileExtended,
  MaimaiData,
  MaimaiProfileExtended,
  PerformaiResult,
} from './performai.types'

const PERFORMAI_API_BASE = 'https://performai.pastelrain.com/v1'
const PERFORMAI_SERVER = 'intl'

/**
 * Custom error class to distinguish API response failures with HTTP status codes and API error codes.
 */
class PerformaiFetchError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message)
    this.name = 'PerformaiFetchError'
  }
}

/**
 * Builds a PerformaiFetchError from a non-OK performai-api response, keeping the API error code.
 */
async function toFetchError(res: Response, fallbackMessage: string): Promise<PerformaiFetchError> {
  const errorJson: unknown = await res.json().catch(() => null)
  const parsedError = ErrorResponseSchema.safeParse(errorJson)
  return parsedError.success
    ? new PerformaiFetchError(
        parsedError.data.error.message,
        res.status,
        parsedError.data.error.code,
      )
    : new PerformaiFetchError(fallbackMessage, res.status)
}

const MAINTENANCE_ERROR_CODE = 'MAINTENANCE'

/**
 * Maps a performai-api MAINTENANCE error to a maintenance result (cached for 5 minutes); null for any other error.
 */
function toMaintenanceResult(err: unknown): PerformaiResult<never> | null {
  if (!(err instanceof PerformaiFetchError) || err.code !== MAINTENANCE_ERROR_CODE) return null
  setResponseHeader('Cache-Control', 'public, max-age=300')
  return {
    maintenance: true,
    data: null,
    reason: err.message || 'SEGA servers are under maintenance',
  }
}

/**
 * Authenticates with SEGA ID via performai-api and retrieves the session cookie.
 */
async function loginToPerformai(game: 'maimai' | 'chunithm'): Promise<string> {
  const segaId = env.SEGA_ID
  const password = env.SEGA_PASSWORD

  if (!segaId || !password) {
    throw new Error(
      'SEGA credentials are not configured. Please set SEGA_ID and SEGA_PASSWORD in Cloudflare secrets or .dev.vars.',
    )
  }

  const loginRes = await fetch(`${PERFORMAI_API_BASE}/${PERFORMAI_SERVER}/${game}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ segaId, password }),
  })

  if (!loginRes.ok) {
    throw await toFetchError(loginRes, `Failed to login to ${game} (${loginRes.status})`)
  }

  const rawLoginJson: unknown = await loginRes.json()
  const parsedLogin = LoginResponseSchema.safeParse(rawLoginJson)

  if (!parsedLogin.success) {
    throw new PerformaiFetchError(
      `Invalid login response schema from ${game}: ${parsedLogin.error.message}`,
      loginRes.status,
    )
  }

  return parsedLogin.data.data.cookie
}

/**
 * Fetches only player profile from performai-api with Zod validation.
 */
async function fetchProfileFromPerformai(
  game: 'maimai' | 'chunithm',
): Promise<MaimaiProfileExtended | ChunithmProfileExtended> {
  const cookie = await loginToPerformai(game)
  const cookieHeaderName = `x-${game}-cookie`

  const profileRes = await fetch(`${PERFORMAI_API_BASE}/${PERFORMAI_SERVER}/${game}/profile`, {
    headers: { [cookieHeaderName]: cookie },
  })

  if (!profileRes.ok) {
    throw await toFetchError(profileRes, `Failed to fetch ${game} profile (${profileRes.status})`)
  }

  const rawProfileJson: unknown = await profileRes.json()

  if (game === 'maimai') {
    const parsedProfile = MaimaiProfileResponseSchema.safeParse(rawProfileJson)
    if (!parsedProfile.success) {
      throw new PerformaiFetchError(
        `Invalid maimai profile schema: ${parsedProfile.error.message}`,
        profileRes.status,
      )
    }
    return parsedProfile.data.data
  }

  const parsedProfile = ChunithmProfileResponseSchema.safeParse(rawProfileJson)
  if (!parsedProfile.success) {
    throw new PerformaiFetchError(
      `Invalid chunithm profile schema: ${parsedProfile.error.message}`,
      profileRes.status,
    )
  }

  return parsedProfile.data.data
}

/**
 * Internal helper to authenticate and safely fetch game profile and rating data from performai-api with Zod validation.
 */
async function fetchFromPerformai(game: 'maimai' | 'chunithm'): Promise<MaimaiData | ChunithmData> {
  const cookie = await loginToPerformai(game)
  const cookieHeaderName = `x-${game}-cookie`

  // Fetch profile & rating in parallel
  const [profileRes, ratingRes] = await Promise.all([
    fetch(`${PERFORMAI_API_BASE}/${PERFORMAI_SERVER}/${game}/profile`, {
      headers: { [cookieHeaderName]: cookie },
    }),
    fetch(`${PERFORMAI_API_BASE}/${PERFORMAI_SERVER}/${game}/rating`, {
      headers: { [cookieHeaderName]: cookie },
    }),
  ])

  if (!profileRes.ok) {
    throw await toFetchError(profileRes, `Failed to fetch ${game} profile (${profileRes.status})`)
  }

  if (!ratingRes.ok) {
    throw await toFetchError(ratingRes, `Failed to fetch ${game} rating (${ratingRes.status})`)
  }

  const rawProfileJson: unknown = await profileRes.json()
  const rawRatingJson: unknown = await ratingRes.json()

  if (game === 'maimai') {
    const parsedProfile = MaimaiProfileResponseSchema.safeParse(rawProfileJson)
    if (!parsedProfile.success) {
      throw new PerformaiFetchError(
        `Invalid maimai profile schema: ${parsedProfile.error.message}`,
        profileRes.status,
      )
    }

    const parsedRating = MaimaiRatingResponseSchema.safeParse(rawRatingJson)
    if (!parsedRating.success) {
      throw new PerformaiFetchError(
        `Invalid maimai rating schema: ${parsedRating.error.message}`,
        ratingRes.status,
      )
    }

    return {
      profile: parsedProfile.data.data,
      rating: parsedRating.data.data,
    }
  }

  const parsedProfile = ChunithmProfileResponseSchema.safeParse(rawProfileJson)
  if (!parsedProfile.success) {
    throw new PerformaiFetchError(
      `Invalid chunithm profile schema: ${parsedProfile.error.message}`,
      profileRes.status,
    )
  }

  const parsedRating = ChunithmRatingResponseSchema.safeParse(rawRatingJson)
  if (!parsedRating.success) {
    throw new PerformaiFetchError(
      `Invalid chunithm rating schema: ${parsedRating.error.message}`,
      ratingRes.status,
    )
  }

  return {
    profile: parsedProfile.data.data,
    rating: parsedRating.data.data,
  }
}

/**
 * Server function to fetch Maimai DX profile only.
 * Implements ISG caching headers and maintenance detection.
 */
export const getMaimaiProfile = createServerFn({ method: 'GET' }).handler(
  async (): Promise<PerformaiResult<MaimaiProfileExtended>> => {
    try {
      const profile = (await fetchProfileFromPerformai('maimai')) as MaimaiProfileExtended

      setResponseHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')

      return {
        maintenance: false,
        data: profile,
      }
    } catch (err) {
      const maintenance = toMaintenanceResult(err)
      if (maintenance) return maintenance

      setResponseHeader('Cache-Control', 'no-store')
      console.error('[performai] Error fetching maimai profile:', err)
      throw err
    }
  },
)

/**
 * Server function to fetch Chunithm profile only.
 * Implements ISG caching headers and maintenance detection.
 */
export const getChunithmProfile = createServerFn({ method: 'GET' }).handler(
  async (): Promise<PerformaiResult<ChunithmProfileExtended>> => {
    try {
      const profile = (await fetchProfileFromPerformai('chunithm')) as ChunithmProfileExtended

      setResponseHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')

      return {
        maintenance: false,
        data: profile,
      }
    } catch (err) {
      const maintenance = toMaintenanceResult(err)
      if (maintenance) return maintenance

      setResponseHeader('Cache-Control', 'no-store')
      console.error('[performai] Error fetching chunithm profile:', err)
      throw err
    }
  },
)

/**
 * Server function to fetch Maimai DX profile and rating data together.
 * Implements ISG caching headers and maintenance detection.
 */
export const getMaimaiData = createServerFn({ method: 'GET' }).handler(
  async (): Promise<PerformaiResult<MaimaiData>> => {
    try {
      const result = (await fetchFromPerformai('maimai')) as MaimaiData

      // ISG cache control: fresh at edge for 1 hour, serve stale up to 24h while revalidating
      setResponseHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')

      return {
        maintenance: false,
        data: result,
      }
    } catch (err) {
      const maintenance = toMaintenanceResult(err)
      if (maintenance) return maintenance

      // Configuration / auth failure: do not cache
      setResponseHeader('Cache-Control', 'no-store')
      console.error('[performai] Error fetching maimai data:', err)
      throw err
    }
  },
)

/**
 * Server function to fetch Chunithm profile and rating data together.
 * Implements ISG caching headers and maintenance detection.
 * (Preserved for future top-50 song queries)
 */
export const getChunithmData = createServerFn({ method: 'GET' }).handler(
  async (): Promise<PerformaiResult<ChunithmData>> => {
    try {
      const result = (await fetchFromPerformai('chunithm')) as ChunithmData

      // ISG cache control: fresh at edge for 1 hour, serve stale up to 24h while revalidating
      setResponseHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')

      return {
        maintenance: false,
        data: result,
      }
    } catch (err) {
      const maintenance = toMaintenanceResult(err)
      if (maintenance) return maintenance

      // Configuration / auth failure: do not cache
      setResponseHeader('Cache-Control', 'no-store')
      console.error('[performai] Error fetching chunithm data:', err)
      throw err
    }
  },
)

/**
 * Unified server function taking game parameter ('maimai' | 'chunithm').
 * (Preserved for future use)
 */
export const getPerformaiData = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      game: z.enum(['maimai', 'chunithm']),
    }),
  )
  .handler(async ({ data: { game } }): Promise<PerformaiResult<MaimaiData | ChunithmData>> => {
    if (game === 'maimai') {
      return getMaimaiData()
    }
    return getChunithmData()
  })
