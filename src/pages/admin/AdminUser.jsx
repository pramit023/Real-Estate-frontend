import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Lock, Unlock, Trash2 } from 'lucide-react'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const roleLabels = [
  { value: 'all', label: 'All' },
  { value: 'buyer', label: 'Buyers' },
  { value: 'seller', label: 'Sellers' },
  { value: 'admin', label: 'Admins' },
]

const getInitials = (name) => {
  if (!name) return 'U'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

const AdminUser = () => {
  const { token } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const loadUsers = async () => {
      if (!token) return
      setLoading(true)
      setError('')
      try {
        const res = await axios.get(`${API_URL}/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setUsers(res.data.users || [])
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load users.')
      } finally {
        setLoading(false)
      }
    }
    loadUsers()
  }, [token])

  const handleBlockToggle = async (userId) => {
    try {
      const res = await axios.patch(
        `${API_URL}/api/admin/users/${userId}/block`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isBlocked: res.data.isBlocked } : u)),
      )
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update user status.')
    }
  }

  const handleDelete = async (userId) => {
    if (!window.confirm('Delete this user permanently?')) return
    try {
      await axios.delete(`${API_URL}/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setUsers((prev) => prev.filter((u) => u._id !== userId))
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete user.')
    }
  }

  const filteredUsers = useMemo(() => {
    if (filter === 'all') return users
    return users.filter((u) => u.role === filter)
  }, [filter, users])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
            Accounts
          </p>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor platform accounts, roles, and access status.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-full border border-border bg-card p-1">
          {roleLabels.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-medium transition',
                filter === item.value
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border/70 bg-background/70 text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                <th className="px-6 py-3.5">User</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Contact</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-muted-foreground">
                    Loading users...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-red-600">
                    {error}
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-muted-foreground">
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u._id} className="transition hover:bg-background/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
                          {getInitials(u.name)}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{u.name}</p>
                          <p className="text-[11px] text-muted-foreground">
                            ID: {u._id.slice(-8).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="default" className="capitalize">
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-foreground">{u.email}</p>
                      <p className="text-xs text-muted-foreground">{u.phone || '—'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={u.isBlocked ? 'destructive' : 'success'}>
                        {u.isBlocked ? 'Suspended' : 'Active'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleBlockToggle(u._id)}
                          title={u.isBlocked ? 'Unblock user' : 'Block user'}
                          className="h-8.5 w-8.5"
                        >
                          {u.isBlocked ? (
                            <Unlock className="h-4 w-4 text-emerald-700" />
                          ) : (
                            <Lock className="h-4 w-4 text-amber-700" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(u._id)}
                          title="Delete user"
                          className="h-8.5 w-8.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminUser
