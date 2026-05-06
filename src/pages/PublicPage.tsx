import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { GATEWAY_URL } from '@/lib/gateway';
import { LayoutRenderer } from '@/components/blocks/LayoutRenderer';
import { Layout } from '@/lib/layout-model';

const BLOCKS_KEY: string = import.meta.env.VITE_X_BLOCKS_KEY ?? '';

interface PageItem {
  ItemId: string;
  title: string;
  slug: string;
  projectHandle: string;
  published: boolean;
  layoutJson: string;
}

const GET_PAGES_QUERY = `
query($where: PageFilterInput!) {
  getPages(where: $where, paging: { pageNo: 1, pageSize: 1 }) {
    items {
      ItemId
      title
      slug
      projectHandle
      published
      layoutJson
    }
  }
}
`;

/**
 * PublicPage — server-rendered live view at /u/:handle/:slug
 *
 * Bug fix: does NOT use gql() helper (which injects auth token).
 * Public pages must be fetchable without a Bearer token — only x-blocks-key.
 */
export const PublicPage = () => {
  const { handle, slug } = useParams<{ handle: string; slug: string }>();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'notfound'>('idle');
  const [pageData, setPageData] = useState<PageItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!handle || !slug) return;

    setStatus('loading');

    const variables = {
      where: {
        projectHandle: { eq: handle },
        slug: { eq: slug },
        published: { eq: true },
      },
    };

    // Direct fetch WITHOUT auth token — public access only needs x-blocks-key
    fetch(GATEWAY_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-blocks-key': BLOCKS_KEY,
      },
      body: JSON.stringify({ query: GET_PAGES_QUERY, variables }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return res.json();
      })
      .then((json) => {
        if (json.errors?.length) {
          throw new Error(json.errors.map((e: any) => e.message).join(' | '));
        }
        const items: PageItem[] = json.data?.getPages?.items ?? [];
        if (items.length > 0) {
          setPageData(items[0]);
          setStatus('success');
          // Set page title
          if (items[0].title) document.title = `${items[0].title} — VibeBuilder`;
        } else {
          setStatus('notfound');
        }
      })
      .catch((err: Error) => {
        setError(err.message);
        setStatus('error');
      });
  }, [handle, slug]);

  // Loading state
  if (status === 'loading' || status === 'idle') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  // Error
  if (status === 'error') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
        <div className="text-4xl">⚠️</div>
        <h1 className="text-xl font-semibold text-gray-900">Something went wrong</h1>
        <pre className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl p-4 max-w-lg text-left whitespace-pre-wrap">{error}</pre>
        <Link to="/" className="text-sm text-indigo-600 hover:underline">← Back to home</Link>
      </div>
    );
  }

  // Not found / unpublished
  if (status === 'notfound') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3 text-center">
        <div className="text-6xl font-bold text-gray-100">404</div>
        <h1 className="text-2xl font-bold text-gray-800">Page not found</h1>
        <p className="text-gray-500 text-sm">This page doesn't exist or hasn't been published yet.</p>
        <Link to="/" className="mt-4 text-sm text-indigo-600 hover:underline">← Back to home</Link>
      </div>
    );
  }

  // Success — parse and render layout
  if (status === 'success' && pageData) {
    let layout: Layout | null = null;

    try {
      const parsed = JSON.parse(pageData.layoutJson || '{}');
      if (parsed && Array.isArray(parsed.blocks)) {
        layout = parsed as Layout;
      }
    } catch {
      // invalid JSON — show raw fallback
    }

    if (!layout || layout.blocks.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen gap-3 text-center">
          <h2 className="text-2xl font-semibold text-gray-700">Page under construction</h2>
          <p className="text-gray-400 text-sm">This page is published but has no content yet.</p>
        </div>
      );
    }

    return <LayoutRenderer layout={layout} />;
  }

  return null;
};
