'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Package,
  MapPin,
  RotateCcw,
  Bike,
  Heart,
  Headphones,
  LogOut,
  User,
  Bell,
  Shield,
  CheckCheck,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/api/config'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import {
  fetchSessionsThunk,
  logoutAllThunk,
  logoutThunk,
  revokeSessionThunk,
  updateCustomerProfileThunk,
} from '@/redux/slices/authSlice'
import {
  fetchNotificationsThunk,
  markAllNotificationsReadThunk,
  markNotificationReadThunk,
} from '@/redux/slices/notificationsSlice'
import { fetchOrdersThunk } from '@/redux/slices/ordersSlice'
import { formatDateTime } from '@/lib/utils'
import { StorefrontShell } from '@/components/layout/StorefrontShell'
import { Breadcrumb } from '@/components/ui/Breadcrumb'

export default function AccountPage() {
  const dispatch = useAppDispatch()
  const { user, addresses, sessions } = useAppSelector((s) => s.auth)
  const orders = useAppSelector((s) => s.orders.orders)
  const { items: notifications, unreadCount } = useAppSelector((s) => s.notifications)

  const [editProfile, setEditProfile] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [savingProfile, setSavingProfile] = useState(false)

  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setPhone(user.phone || '')
      dispatch(fetchNotificationsThunk())
      dispatch(fetchSessionsThunk())
      if (user.role === 'customer') {
        dispatch(fetchOrdersThunk())
      }
    }
  }, [dispatch, user])

  const cards = [
    {
      title: 'My Orders',
      desc: `${orders.length} ${orders.length === 1 ? 'order' : 'orders'} placed`,
      href: '/account/orders',
      icon: Package,
    },
    {
      title: 'Saved Addresses',
      desc: `${addresses.length} delivery ${addresses.length === 1 ? 'address' : 'addresses'}`,
      href: '/account/addresses',
      icon: MapPin,
    },
    { title: 'My Garage', desc: 'Manage saved motorcycles', href: '/garage', icon: Bike },
    { title: 'Wishlist', desc: 'Saved spare parts', href: '/wishlist', icon: Heart },
    { title: 'Returns & Refunds', desc: 'Track return requests', href: '/account/returns', icon: RotateCcw },
    { title: 'Customer Support', desc: 'Rider help center & warranty info', href: '/support', icon: Headphones },
  ]

  const handleSignOut = async () => {
    await dispatch(logoutThunk())
    toast.success('Signed out')
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      await dispatch(
        updateCustomerProfileThunk({
          name: name.trim(),
          phone: phone.trim(),
        })
      ).unwrap()
      setEditProfile(false)
      toast.success('Profile updated')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update profile'))
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <StorefrontShell>
      <div className="container-main py-8 md:py-10 space-y-8">
        <div>
          <Breadcrumb items={[{ label: 'My Account' }]} />

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-light-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <User className="h-7 w-7" />
              </div>
              <div>
                <h1 className="font-heading text-2xl font-bold uppercase text-text-primary">
                  {user ? user.name || 'Rider Account' : 'Your Account'}
                </h1>
                <p className="text-sm text-text-secondary">
                  {user
                    ? `${user.email}${user.phone ? ` · ${user.phone}` : ''}`
                    : 'Sign in or register to save delivery addresses and sync your orders'}
                </p>
              </div>
            </div>
            {user ? (
              <div className="flex flex-wrap items-center gap-2">
                {user.role === 'customer' && (
                  <button
                    type="button"
                    onClick={() => setEditProfile((v) => !v)}
                    className="btn-outline text-xs"
                  >
                    {editProfile ? 'Close Edit' : 'Edit Profile'}
                  </button>
                )}
                {user.role === 'admin' && (
                  <Link href="/admin" className="btn-secondary text-xs">
                    Admin Console
                  </Link>
                )}
                {user.role === 'delivery' && (
                  <Link href="/delivery" className="btn-secondary text-xs">
                    Delivery Portal
                  </Link>
                )}
                <button type="button" onClick={handleSignOut} className="btn-outline text-xs">
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-primary text-xs">
                  Sign In
                </Link>
                <Link href="/register" className="btn-outline text-xs">
                  Create Account
                </Link>
              </div>
            )}
          </div>

          {user && editProfile && (
            <form
              onSubmit={handleSaveProfile}
              className="mt-4 grid grid-cols-1 gap-3 rounded-card border border-border bg-light-white p-5 sm:grid-cols-3"
            >
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="input text-xs"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number"
                className="input text-xs"
              />
              <button type="submit" disabled={savingProfile} className="btn-primary text-xs">
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <Link
                key={c.href}
                href={c.href}
                className="card flex items-start gap-4 border border-border p-5 hover:border-primary"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-button bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-text-primary">{c.title}</h2>
                  <p className="text-xs text-text-secondary">{c.desc}</p>
                </div>
              </Link>
            )
          })}
        </div>

        {user && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-card border border-border bg-light-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-heading text-lg font-bold uppercase text-text-primary">
                  <Bell className="h-4 w-4 text-primary" /> Notifications ({unreadCount} unread)
                </h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => dispatch(markAllNotificationsReadThunk())}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="text-xs text-text-secondary">No notifications yet.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {notifications.slice(0, 10).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => !n.read && dispatch(markNotificationReadThunk(n.id))}
                      className={`w-full rounded-button border p-3 text-left text-xs transition ${
                        n.read ? 'border-border bg-light/40 text-text-secondary' : 'border-primary/40 bg-primary/5'
                      }`}
                    >
                      <p className="font-semibold text-text-primary">{n.title}</p>
                      <p className="mt-0.5">{n.message}</p>
                      <p className="mt-1 text-[10px] text-text-secondary">{formatDateTime(n.createdAt)}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-card border border-border bg-light-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-heading text-lg font-bold uppercase text-text-primary">
                  <Shield className="h-4 w-4 text-primary" /> Active Sessions ({sessions.length})
                </h2>
                {sessions.length > 1 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await dispatch(logoutAllThunk())
                      toast.success('Signed out from all devices')
                    }}
                    className="text-xs font-semibold text-error hover:underline"
                  >
                    Sign Out All Devices
                  </button>
                )}
              </div>
              {sessions.length === 0 ? (
                <p className="text-xs text-text-secondary">Current browser session active.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-button border border-border p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-text-primary">
                          {s.device_info || 'Web Session'}
                        </p>
                        <p className="text-text-secondary">
                          {s.ip_address || 'IP hidden'} · {formatDateTime(s.last_activity_at || s.created_at)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await dispatch(revokeSessionThunk(s.id))
                          toast('Session revoked')
                        }}
                        className="text-text-secondary hover:text-error"
                        title="Revoke session"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  )
}
