'use client'

import { useState, useEffect, useCallback } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import DataTable from '@/components/admin/DataTable'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'

interface PageRow {
  id: string
  slug: string
  title: string
  content: string
  updatedAt: string
}

export default function AdminContentPagesPage() {
  const [pages, setPages] = useState<PageRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingSlug, setEditingSlug] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchPages = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/admin/content/pages')
      const json = await res.json()
      if (json.success) setPages(json.data)
    } catch {
      toast.error('Failed to load pages')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetchPages() }, [fetchPages])

  const handleEdit = (page: PageRow) => {
    setEditingSlug(page.slug)
    setEditTitle(page.title)
    setEditContent(page.content ?? '')
  }

  const handleSave = async () => {
    if (!editingSlug) return
    setSaving(true)
    try {
      const body: Record<string, string> = {}
      if (editTitle.trim()) body.title = editTitle.trim()
      if (editContent.trim()) body.content = editContent.trim()

      const res = await fetch(`/api/admin/content/pages/${editingSlug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Page updated')
        setEditingSlug(null)
        fetchPages()
      } else {
        toast.error(json.error ?? 'Failed to save')
      }
    } catch {
      toast.error('Failed to save page')
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    { key: 'title', header: 'Title' },
    {
      key: 'slug',
      header: 'Slug',
      render: (row: PageRow) => (
        <span className="font-mono text-sm text-muted-foreground">/{row.slug}</span>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Last Updated',
      render: (row: PageRow) => (
        <span className="text-sm text-muted-foreground">{formatDate(row.updatedAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row: PageRow) => (
        <Button variant="outline" size="sm" onClick={() => handleEdit(row)}>
          Edit
        </Button>
      ),
    },
  ]

  if (editingSlug) {
    return (
      <div>
        <div className="mb-6 flex items-center gap-4">
          <Button variant="ghost" onClick={() => setEditingSlug(null)}>&larr; Back</Button>
          <h1 className="font-display text-2xl font-bold text-foreground">Edit Page</h1>
        </div>

        <div className="max-w-2xl space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Slug</label>
            <span className="font-mono text-sm text-muted-foreground">/{editingSlug}</span>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Title</label>
            <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Content (Markdown)</label>
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="h-64 font-mono text-sm"
              placeholder="Markdown content..."
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
              Save
            </Button>
            <Button variant="outline" onClick={() => setEditingSlug(null)}>Cancel</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Content Pages</h1>
        <p className="text-sm text-muted-foreground">Manage static pages like About Us, FAQ, etc.</p>
      </div>

      <DataTable
        columns={columns as unknown as import('@/components/admin/DataTable').Column<Record<string, unknown>>[]}
        rows={pages as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No pages found"
        rowKey={(row: Record<string, unknown>) => (row as unknown as PageRow).id}
      />
    </div>
  )
}
