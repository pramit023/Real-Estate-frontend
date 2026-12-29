import React, { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { MessageSquare, Send, Trash2, User } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import API_URL from '../../../config'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const formatTime = (value) => {
  if (!value) return ''
  return new Date(value).toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const SellerMessages = () => {
  const { token, user } = useAuth()
  const location = useLocation()
  const [chats, setChats] = useState([])
  const [selectedChatId, setSelectedChatId] = useState(() => location.state?.chat?._id || '')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token])

  const selectedChat = chats.find((chat) => chat._id === selectedChatId) || chats[0]

  const getCounterparty = (chat) => {
    if (!chat) return { name: 'Participant', role: '' }
    if (user?.role === 'buyer') {
      return { name: chat.seller?.name || 'Seller', role: 'Seller' }
    }
    return { name: chat.buyer?.name || 'Buyer', role: 'Buyer' }
  }

  const loadChats = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const res = await axios.get(`${API_URL}/api/chat/user`, { headers })
      const nextChats = res.data.chats || res.data || []
      setChats(nextChats)
      setSelectedChatId((current) => current || nextChats[0]?._id || '')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load messages.')
    } finally {
      setLoading(false)
    }
  }, [headers, token])

  useEffect(() => {
    queueMicrotask(loadChats)
  }, [loadChats])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!selectedChat || !message.trim()) return
    setSending(true)
    setError('')
    try {
      const res = await axios.post(
        `${API_URL}/api/chat/send`,
        { chatId: selectedChat._id, text: message.trim() },
        { headers },
      )
      const updatedChat = res.data.chat
      setChats((prev) => prev.map((chat) => (chat._id === updatedChat._id ? updatedChat : chat)))
      setMessage('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send message.')
    } finally {
      setSending(false)
    }
  }

  const handleDelete = async (chatId) => {
    if (!window.confirm('Delete this conversation?')) return
    try {
      await axios.delete(`${API_URL}/api/chat/${chatId}`, { headers })
      setChats((prev) => prev.filter((chat) => chat._id !== chatId))
      setSelectedChatId('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete conversation.')
    }
  }

  const activeParty = getCounterparty(selectedChat)

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">
          Direct Inbox
        </p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep property conversations organized directly between buyers and sellers.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-border bg-card">
          <div className="loader mb-3" />
          <p className="text-sm text-muted-foreground">Loading conversations...</p>
        </div>
      ) : chats.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <MessageSquare className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-2xl font-normal text-foreground">No conversations yet</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Messages will appear here once a buyer or seller starts a property chat.
          </p>
        </div>
      ) : (
        <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_2px_12px_-2px_rgba(20,20,19,0.04)] lg:grid-cols-[320px_1fr]">
          {/* Thread List */}
          <aside className="border-b border-border lg:border-r lg:border-b-0">
            <div className="border-b border-border/70 px-5 py-3.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-muted-foreground">
              Conversations ({chats.length})
            </div>
            <div className="max-h-[280px] overflow-y-auto lg:max-h-[560px]">
              {chats.map((chat) => {
                const party = getCounterparty(chat)
                const lastMessage = chat.messages?.[chat.messages.length - 1]
                const isActive = selectedChat?._id === chat._id
                return (
                  <button
                    key={chat._id}
                    type="button"
                    onClick={() => setSelectedChatId(chat._id)}
                    className={cn(
                      'w-full border-b border-border/60 px-5 py-4 text-left transition',
                      isActive ? 'bg-primary-light/65' : 'bg-card hover:bg-muted/60',
                    )}
                  >
                    <div className="mb-1.5 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{party.name}</p>
                        <p className="truncate text-xs text-primary">
                          {chat.property?.title || 'Property chat'}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {formatTime(lastMessage?.createdAt)}
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {lastMessage?.text || 'No messages yet'}
                    </p>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Active Thread */}
          <section className="flex min-h-[540px] flex-col">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
                  <User className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-foreground">
                    {activeParty.name}
                  </h2>
                  <p className="truncate text-xs text-muted-foreground">
                    {selectedChat?.property?.title}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(selectedChat._id)}
                title="Delete conversation"
                className="text-muted-foreground hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto bg-background/70 p-6">
              {selectedChat?.messages?.length ? (
                selectedChat.messages.map((item) => {
                  const fromMe = item.sender?._id === user?._id || item.sender === user?._id
                  return (
                    <div
                      key={item._id || item.createdAt}
                      className={cn('flex', fromMe ? 'justify-end' : 'justify-start')}
                    >
                      <div
                        className={cn(
                          'max-w-[78%] rounded-2xl px-4 py-3 text-sm',
                          fromMe
                            ? 'bg-foreground text-background'
                            : 'border border-border bg-card text-foreground shadow-sm',
                        )}
                      >
                        <p className="break-words leading-relaxed">{item.text}</p>
                        <p
                          className={cn(
                            'mt-1 text-[10px]',
                            fromMe ? 'text-white/60' : 'text-muted-foreground',
                          )}
                        >
                          {formatTime(item.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Start the conversation below.
                </div>
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2.5 border-t border-border bg-card p-4"
            >
              <Input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-full"
              />
              <Button type="submit" disabled={sending || !message.trim()} className="px-5">
                <Send className="h-4 w-4" />
                {sending ? 'Sending...' : 'Send'}
              </Button>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default SellerMessages
