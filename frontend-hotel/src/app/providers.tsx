'use client'

import { ChakraProvider, extendTheme } from '@chakra-ui/react'
import { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CacheProvider } from '@emotion/react'
import createCache from '@emotion/cache'
import type { EmotionCache } from '@emotion/cache'
import { useServerInsertedHTML } from 'next/navigation'

// 🎨 Définition du thème personnalisé
const theme = extendTheme({
  colors: {
    brand: {
      50: '#e3f2f9',
      100: '#c5e4f3',
      500: '#3182CE',
      700: '#2B6CB0',
    },
  },
  fonts: {
    heading: `'Inter', sans-serif`,
    body: `'Inter', sans-serif`,
  },
  styles: {
    global: {
      body: {
        bg: 'gray.50',
        color: 'gray.800',
      },
    },
  },
})

// 🌟 Provider global Chakra
function EmotionCacheProvider({ children }: { children: ReactNode }) {
  const cache = createCache({ key: 'css', prepend: true }) as EmotionCache & {
    compat?: boolean
    inserted: Record<string, string>
  }
  // compat true pour éviter certains décalages entre SSR/CSR
  cache.compat = true

  useServerInsertedHTML(() => {
    // Inject styles SSR pour éviter mismatch
    const inserted: Record<string, string> = cache.inserted
    const names = Object.keys(inserted)
    const styles = Object.values(inserted).join(' ')
    if (names.length === 0) return null
    return (
      <style
        data-emotion={`${cache.key} ${names.join(' ')}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    )
  })

  return <CacheProvider value={cache}>{children}</CacheProvider>
}

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  })

  return (
    <EmotionCacheProvider>
      <ChakraProvider theme={theme}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </ChakraProvider>
    </EmotionCacheProvider>
  )
}
