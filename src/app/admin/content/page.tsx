'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatDate } from '@/lib/utils'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminListCmsPagesQuery,
  useAdminUpsertCmsPageMutation,
} from '@/redux/api'

interface ContentRow {
  id: string
  title: string
  slug: string
  content: string
  is_published: boolean
  updated_at: string
}

export default function AdminContentPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListCmsPagesQuery(undefined, { skip })
  const [upsertCmsPage] = useAdminUpsertCmsPageMutation()

  const rows: ContentRow[] = data.map((p) => ({
    id: String(p.id),
    title: String(p.title || ''),
    slug: String(p.slug || ''),
    content: String(p.content || ''),
    is_published: p.is_published !== false,
    updated_at: String(p.updated_at || ''),
  }))

  return (
    <AdminShell title="Content Management">
      <AdminCrudTable<ContentRow>
        title="CMS Pages"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Save / Upsert Page"
        columns={[
          { key: 'title', label: 'Page Title' },
          { key: 'slug', label: 'Slug' },
          { key: 'is_published', label: 'Published', render: (r) => (r.is_published ? 'Yes' : 'Draft') },
          { key: 'updated_at', label: 'Last Updated', render: (r) => (r.updated_at ? formatDate(r.updated_at) : '—') },
        ]}
        createFields={[
          { key: 'title', label: 'Page Title', required: true },
          { key: 'slug', label: 'Route Slug', required: true },
          { key: 'content', label: 'HTML / Markdown Content', type: 'textarea', required: true },
          { key: 'is_published', label: 'Published', type: 'checkbox', defaultValue: true },
        ]}
        editFields={[
          { key: 'title', label: 'Page Title', required: true },
          { key: 'slug', label: 'Route Slug', required: true },
          { key: 'content', label: 'Content', type: 'textarea' },
          { key: 'is_published', label: 'Published', type: 'checkbox' },
        ]}
        onCreate={async (values) => {
          await upsertCmsPage({
            title: String(values.title),
            slug: String(values.slug).trim().toLowerCase(),
            content: String(values.content || ''),
            is_published: Boolean(values.is_published),
          }).unwrap()
        }}
        onUpdate={async (_row, values) => {
          await upsertCmsPage({
            title: String(values.title),
            slug: String(values.slug).trim().toLowerCase(),
            content: String(values.content || ''),
            is_published: Boolean(values.is_published),
          }).unwrap()
        }}
      />
    </AdminShell>
  )
}
