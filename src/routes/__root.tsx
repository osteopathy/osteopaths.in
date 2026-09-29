import { useMemo } from 'react'
import { Toaster } from "@/components/ui/toast"

import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  useRouterState,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import { NuqsAdapter } from 'nuqs/adapters/tanstack-router'

import TanStackQueryProvider from '../integrations/tanstack-query/root-provider'
import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'

import { TooltipProvider } from "@/components/ui/tooltip"

import appCss from '../styles.css?url'

import type { QueryClient } from '@tanstack/react-query'
import Header from '#/components/Header'
import Footer from '#/components/Footer'
import { RouteErrorBoundary, RoutePendingBoundary } from '#/components/route-boundaries'
import { isProviderRoutePath, isPublicProfileRoute } from '#/lib/provider-access'
import { listServiceSlugsFn } from '#/lib/service-registry.functions'

interface MyRouterContext {
  queryClient: QueryClient
}

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`
const SITE_ORIGIN = 'http://localhost:3000'

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Carepath | Find Care',
			},
			{
				name: 'description',
				content: 'Understand your care options, compare provider profiles, and find the right provider near you.',
      },
			{
				name: 'robots',
				content: 'index,follow',
			},
    ],
    links: [
			{
				rel: 'canonical',
				href: SITE_ORIGIN,
			},
			{
				rel: 'icon',
				href: '/favicon.svg',
        type: 'image/svg+xml',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Carepath',
          url: SITE_ORIGIN,
          description: 'A directory to understand, compare, and connect with healthcare service providers.',
          logo: `${SITE_ORIGIN}/favicon.svg`,
        }),
      },
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Carepath',
          url: SITE_ORIGIN,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_ORIGIN}/?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        }),
      },
    ],
  }),
  pendingComponent: RoutePendingBoundary,
  errorComponent: RouteErrorBoundary,
  shellComponent: RootDocument,
  beforeLoad: async () => {
    const serviceSlugs = await listServiceSlugsFn()
    return { serviceSlugs, serviceSlugSet: new Set(serviceSlugs) }
  },
  loader: ({ context }) => context.serviceSlugs,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
	const serviceSlugs = Route.useLoaderData()
	const serviceSlugSet = useMemo(() => new Set(serviceSlugs), [serviceSlugs])
	const isProviderRoute = isProviderRoutePath(pathname, serviceSlugSet)
	const publicProfileRoute = isPublicProfileRoute(pathname, serviceSlugSet)
	// Standalone documents (a printable page, a page meant to be copied whole
	// into another app) render without the site header/footer, which would
	// otherwise print, or get copied, along with them.
	const isStandaloneDocumentRoute = pathname === '/proposition' || pathname === '/partner-email'
	const showSiteChrome = !isProviderRoute && !publicProfileRoute && !isStandaloneDocumentRoute

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
			<body className="flex min-h-screen flex-col font-sans antialiased wrap-anywhere selection:bg-[rgba(79,184,178,0.24)]">
<TanStackQueryProvider>
			{showSiteChrome && <Header />}
			<div className="flex min-h-0 flex-1 flex-col">
					<NuqsAdapter>
				<TooltipProvider>
          {children}
          <TanStackDevtools
            config={{
              position: 'bottom-right',
            }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
              TanStackQueryDevtools,
            ]}
          />
				</TooltipProvider>
				</NuqsAdapter>
			</div>
        </TanStackQueryProvider>
				{showSiteChrome && <Footer />}
        <Scripts />
				<Toaster />
      </body>
    </html>
  )
}
