import { unstable_cache } from 'next/cache';

const pendingRequests = new Map();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Next's Data Cache is shared by build workers. A new build key keeps data fresh.
const fetchCachedGraphQL = unstable_cache(
    async (endpoint, query, variablesJson) => {
        const maxAttempts = 2;
        let lastError;

        for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query, variables: JSON.parse(variablesJson) }),
                    // Cache only validated data in the outer build-specific cache.
                    cache: 'no-store',
                });

                if (!response.ok) {
                    throw new Error(`GraphQL request failed: ${response.status}`);
                }

                const json = await response.json();
                if (json.errors?.length) {
                    throw new Error(json.errors[0]?.message || 'GraphQL error');
                }
                if (!json.data) {
                    throw new Error('GraphQL response is missing data');
                }

                return json.data;
            } catch (error) {
                lastError = error;
                if (attempt < maxAttempts) await sleep(300 * attempt);
            }
        }

        throw lastError;
    },
    ['catalog-build', process.env.CATALOG_BUILD_ID || 'development'],
    { revalidate: false }
);

export function fetchBuildGraphQL(endpoint, query, variables = {}) {
    if (!endpoint) {
        throw new Error('Missing GraphQL endpoint. Set NEXT_PUBLIC_GRAPHQL_URL.');
    }

    const variablesJson = JSON.stringify(variables);
    const key = JSON.stringify([endpoint, query, variablesJson]);
    if (!pendingRequests.has(key)) {
        // Coalesce identical concurrent requests within the same worker as well.
        const request = fetchCachedGraphQL(endpoint, query, variablesJson)
            .finally(() => pendingRequests.delete(key));
        pendingRequests.set(key, request);
    }
    return pendingRequests.get(key);
}
