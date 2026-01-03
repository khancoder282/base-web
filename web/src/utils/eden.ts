import { edenFetch } from '@elysiajs/eden'
import type { App } from '../../../src/index'

const client = edenFetch<App>(typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

export const fetch: typeof client = (async (url: any, options: any) => {
    const response = await client(url, options)

    // Check if error status is 401 (Unauthorized)
    if (response.error?.status === 401) {
        // Prevent infinite loop if the failed request is the refresh endpoint itself
        if (typeof url === 'string' && url.includes('/auth/refresh')) {
            return response
        }

        // Attempt to refresh the token
        const refreshResponse = await client('/api/auth/refresh', {
            method: 'POST'
        })

        // If refresh is successful (no error), retry the original request
        if (!refreshResponse.error) {
            return await client(url, options)
        }
    }

    return response
}) as typeof client
