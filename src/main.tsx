import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/noto-sans-kr'
import { App } from '@/App'
import { restoreTheme } from '@/utils/theme'
import '@/index.css'

restoreTheme()

const rootElement = document.getElementById('root')
const queryClient = new QueryClient()

if (!rootElement) {
  throw new Error('React root element is missing')
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
