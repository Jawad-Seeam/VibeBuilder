/**
 * Data Gateway GraphQL helper
 *
 * Constructs the SeliseBlocks Data Gateway endpoint from Vite env vars and
 * exposes a lightweight `gql<T>()` function that wraps a plain `fetch` POST.
 *
 * Required env vars (set in .env):
 *   VITE_API_BASE_URL    – e.g. https://api.seliseblocks.com
 *   VITE_PROJECT_SLUG    – e.g. deukrk
 *   VITE_X_BLOCKS_KEY    – API key for the x-blocks-key header
 */

import { useAuthStore } from '@/state/store/auth';

const BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';
const PROJECT_SLUG: string = import.meta.env.VITE_PROJECT_SLUG ?? '';
const BLOCKS_KEY: string = import.meta.env.VITE_X_BLOCKS_KEY ?? '';

if (!BASE_URL) {
  throw new Error('[gateway] VITE_API_BASE_URL is not set. Check your .env file.');
}
if (!PROJECT_SLUG) {
  throw new Error('[gateway] VITE_PROJECT_SLUG is not set. Check your .env file.');
}
if (!BLOCKS_KEY) {
  throw new Error('[gateway] VITE_X_BLOCKS_KEY is not set. Check your .env file.');
}

const cleanBase = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;

/** The fully-constructed gateway endpoint. Logged once in DebugGateway. */
export const GATEWAY_URL = `${cleanBase}/uds/v1/${PROJECT_SLUG}/gateway`;

interface GqlResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

/**
 * Execute a GraphQL query/mutation against the Data Gateway.
 *
 * @param query     GraphQL document string
 * @param variables Optional variables object
 * @returns         Typed `data` payload from the response
 * @throws          Error when env vars are missing, HTTP fails, or GraphQL errors are returned
 */
export async function gql<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const { accessToken } = useAuthStore.getState();

  const headers: Record<string, string> = {
    'content-type': 'application/json',
    'x-blocks-key': BLOCKS_KEY,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(GATEWAY_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`[gateway] HTTP ${response.status} ${response.statusText}`);
  }

  const json: GqlResponse<T> = await response.json();

  if (json.errors && json.errors.length > 0) {
    throw new Error(
      `[gateway] GraphQL errors: ${json.errors.map((e) => e.message).join(' | ')}`
    );
  }

  return json.data as T;
}
