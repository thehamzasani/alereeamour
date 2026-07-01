'use client'

import { useState, useEffect } from 'react'
import { Loader2, Send, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatRelativeTime } from '@/lib/utils'
import { toast } from 'sonner'

interface BroadcastLog {
  id: string
  admin: { name: string }
  note: string | null
  createdAt: string
}

export default function AdminNotificationsPage() {
  const [templateType, setTemplateType] = useState('order-confirmed')
  const [templateHtml, setTemplateHtml] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)

  // Broadcast
  const [audience, setAudience] = useState('ALL')
  const [city, setCity] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  // Recent broadcasts
  const [recentBroadcasts, setRecentBroadcasts] = useState<BroadcastLog[]>([])
  const [loadingBroadcasts, setLoadingBroadcasts] = useState(true)

  useEffect(() => {
    const fetchBroadcasts = async () => {
      try {
        const res = await fetch('/api/admin/audit-logs?action=BROADCAST&limit=10')
        const json = await res.json()
        if (json.success) {
          setRecentBroadcasts(json.data ?? [])
        }
      } catch { /* ignore */ }
      setLoadingBroadcasts(false)
    }
    fetchBroadcasts()
  }, [])

  useEffect(() => {
    // Estimate not fetched - count will be returned after sending
  }, [audience, city])

  const handleSend = async () => {
    setSending(true)
    try {
      const res = await fetch('/api/admin/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, body, audience, city: audience === 'CITY' ? city : undefined }),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(`Broadcast sent to ${json.data.sentCount} recipient(s)`)
        setSubject('')
        setBody('')
        setConfirmOpen(false)

        // Refresh broadcasts
        const logsRes = await fetch('/api/admin/audit-logs?action=BROADCAST&limit=10')
        const logsJson = await logsRes.json()
        if (logsJson.success) setRecentBroadcasts(logsJson.data ?? [])
      } else {
        toast.error(json.error ?? 'Failed to send')
      }
    } catch {
      toast.error('Failed to send broadcast')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Notifications</h1>
        <p className="text-sm text-muted-foreground">Manage email templates and send broadcasts</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Email Templates */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Email Templates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Template</Label>
              <Select value={templateType} onValueChange={setTemplateType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="order-confirmed">Order Confirmed</SelectItem>
                  <SelectItem value="order-shipped">Order Shipped</SelectItem>
                  <SelectItem value="order-delivered">Order Delivered</SelectItem>
                  <SelectItem value="welcome">Welcome Email</SelectItem>
                  <SelectItem value="back-in-stock">Back in Stock</SelectItem>
                  <SelectItem value="password-reset">Password Reset</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>HTML Preview</Label>
              <Textarea
                value={templateHtml}
                onChange={(e) => setTemplateHtml(e.target.value)}
                className="h-48 font-mono text-xs"
                placeholder="Templates are React Email components (src/emails/) and cannot be edited here. This is a UI preview placeholder."
                readOnly
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setPreviewOpen(true)} disabled={!templateHtml}>
                <Eye className="h-4 w-4 mr-1" /> Preview
              </Button>
              <Button variant="outline" disabled>
                Save
              </Button>
              <p className="text-xs text-muted-foreground self-center ml-2">
                Templates are React components — edit in src/emails/
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Broadcast */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Send Broadcast</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label>Audience</Label>
              <Select value={audience} onValueChange={setAudience}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Customers</SelectItem>
                  <SelectItem value="VIP">VIP (Spent &gt; PKR 10,000)</SelectItem>
                  <SelectItem value="NEW">New (Joined &lt; 7 days)</SelectItem>
                  <SelectItem value="CITY">By City</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {audience === 'CITY' && (
              <div>
                <Label>City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Lahore" />
              </div>
            )}

            <div>
              <Label>Subject</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email subject line" />
            </div>

            <div>
              <Label>Body</Label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="h-32"
                placeholder="Write your message here..."
              />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Recipient count will be confirmed after sending
              </p>
              <Button
                onClick={() => setConfirmOpen(true)}
                disabled={!subject.trim() || !body.trim()}
              >
                <Send className="h-4 w-4 mr-1" />
                Send Broadcast
              </Button>
            </div>

            {/* Recent Broadcasts */}
            <div className="mt-4 pt-4 border-t">
              <h4 className="text-sm font-medium text-foreground mb-2">Recent Broadcasts</h4>
              {loadingBroadcasts ? (
                <div className="h-16 bg-muted rounded animate-pulse" />
              ) : recentBroadcasts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No broadcasts sent yet</p>
              ) : (
                <div className="space-y-1">
                  {recentBroadcasts.map((log) => {
                    const sentMatch = log.note?.match(/(\d+) recipients?/)
                    return (
                      <div key={log.id} className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{log.admin.name}</span>
                        <span className="text-muted-foreground">
                          {sentMatch ? `${sentMatch[1]} recipients` : log.note}
                        </span>
                        <span className="text-muted-foreground">{formatRelativeTime(log.createdAt)}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Email Preview</DialogTitle>
          </DialogHeader>
          <div className="border rounded-lg p-4 bg-white max-h-[60vh] overflow-auto">
            <div dangerouslySetInnerHTML={{ __html: templateHtml }} />
          </div>
        </DialogContent>
      </Dialog>

      {/* Send Confirm Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Broadcast</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <p><strong>Audience:</strong> {audience}{audience === 'CITY' && city ? ` (${city})` : ''}</p>
            <p><strong>Subject:</strong> {subject}</p>
            <p><strong>Body preview:</strong> {body.slice(0, 100)}...</p>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button onClick={handleSend} disabled={sending}>
              {sending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
              Confirm & Send
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
