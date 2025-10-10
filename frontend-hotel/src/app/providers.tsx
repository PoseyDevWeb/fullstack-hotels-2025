'use client'

import { ChakraProvider, createSystem, defaultConfig } from '@chakra-ui/react'
import { ReactNode } from 'react'

const system = createSystem(defaultConfig, {
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: '#e3f2f9' },
          100: { value: '#c5e4f3' },
          500: { value: '#3182CE' },
          700: { value: '#2B6CB0' },
        },
      },
      fonts: {
        heading: { value: `'Inter', sans-serif` },
        body: { value: `'Inter', sans-serif` },
      },
    },
  },
  globalCss: {
    body: {
      bg: 'gray.50',
      color: 'gray.800',
    },
  },
})

export function Providers({ children }: { children: ReactNode }) {
  return <ChakraProvider value={system}>{children}</ChakraProvider>
}
