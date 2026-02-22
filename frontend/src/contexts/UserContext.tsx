'use client'

import { createContext, useContext, ReactNode } from 'react'

export type UserRole = 'user' | 'admin' | 'superadmin'

interface UserContextType {
  role: UserRole
  isAdmin: boolean
  email: string | null
  name: string | null
}

const UserContext = createContext<UserContextType | undefined>(undefined)

interface UserProviderProps {
  children: ReactNode
  role: UserRole
  email?: string | null
  name?: string | null
}

export function UserProvider({ children, role, email = null, name = null }: UserProviderProps) {
  const isAdmin = role === 'admin' || role === 'superadmin'

  return (
    <UserContext.Provider value={{ role, isAdmin, email, name }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    // Return default values when used outside provider (e.g., during SSR or in layouts without auth)
    return {
      role: 'user' as UserRole,
      isAdmin: false,
      email: null,
      name: null,
    }
  }
  return context
}
