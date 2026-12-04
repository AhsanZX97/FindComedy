import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { AuthProvider, useAuth } from '../AuthContext'

const memberOf = new Set<string>()

vi.mock('../../../services/supabase', () => {
  const session = { user: { id: 'u1' } }
  return {
    isSupabaseConfigured: true,
    supabase: {
      auth: {
        getSession: () => Promise.resolve({ data: { session } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
      from: (table: string) => {
        const result = () => Promise.resolve({ data: memberOf.has(table) ? { user_id: 'u1' } : null, error: null })
        const query = { select: () => query, eq: () => query, single: result, maybeSingle: result }
        return query
      },
    },
  }
})

function Roles() {
  const { isAdmin, canEditArticles, isLoading } = useAuth()
  return <p>{isLoading ? 'loading' : `admin:${isAdmin} articles:${canEditArticles}`}</p>
}

async function rolesFor(...tables: string[]) {
  memberOf.clear()
  tables.forEach((table) => memberOf.add(table))
  render(<AuthProvider><Roles /></AuthProvider>)
  return (await screen.findByText(/admin:/)).textContent
}

describe('AuthProvider roles', () => {
  afterEach(cleanup)

  it('gives an article editor articles access without admin', async () => {
    expect(await rolesFor('article_editors')).toBe('admin:false articles:true')
  })

  it('gives an admin articles access', async () => {
    expect(await rolesFor('admins')).toBe('admin:true articles:true')
  })

  it('gives everyone else neither', async () => {
    expect(await rolesFor()).toBe('admin:false articles:false')
  })
})
