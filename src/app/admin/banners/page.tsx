'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreateBannerMutation,
  useAdminDeleteBannerMutation,
  useAdminListBannersQuery,
  useAdminUpdateBannerMutation,
} from '@/redux/api'

interface BannerRow {
  id: string
  title: string
  subtitle: string
  image_url: string
  link_url: string
  position: string
  is_active: boolean
}

const BANNER_POSITIONS = [
  'home_hero',
  'category_top',
  'product_page',
  'cart_drawer',
  'checkout',
]

export default function AdminBannersPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data = [], isLoading, isFetching, refetch } = useAdminListBannersQuery(undefined, { skip })
  const [createBanner] = useAdminCreateBannerMutation()
  const [updateBanner] = useAdminUpdateBannerMutation()
  const [deleteBanner] = useAdminDeleteBannerMutation()

  const rows: BannerRow[] = data.map((b) => ({
    id: String(b.id),
    title: String(b.title || ''),
    subtitle: String(b.subtitle || ''),
    image_url: String(b.image_url || ''),
    link_url: String(b.link_url || ''),
    position: String(b.position || 'home_hero'),
    is_active: b.is_active !== false,
  }))

  return (
    <AdminShell title="Homepage Banner Management">
      <AdminCrudTable<BannerRow>
        title="Banners"
        rows={rows}
        loading={isLoading || isFetching}
        onRefresh={refetch}
        onAddLabel="Add Banner"
        columns={[
          { key: 'title', label: 'Banner Title' },
          { key: 'position', label: 'Placement' },
          { key: 'image_url', label: 'Image URL' },
          { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
        ]}
        createFields={[
          { key: 'title', label: 'Banner Title', required: true },
          { key: 'subtitle', label: 'Subtitle' },
          { key: 'image_url', label: 'Image URL', required: true, defaultValue: '/images/hero-rider.svg' },
          { key: 'link_url', label: 'Destination Link', defaultValue: '/shop' },
          { key: 'position', label: 'Placement', type: 'select', options: BANNER_POSITIONS, defaultValue: 'home_hero' },
          { key: 'is_active', label: 'Active', type: 'checkbox', defaultValue: true },
        ]}
        editFields={[
          { key: 'title', label: 'Banner Title', required: true },
          { key: 'subtitle', label: 'Subtitle' },
          { key: 'image_url', label: 'Image URL', required: true },
          { key: 'link_url', label: 'Destination Link' },
          { key: 'position', label: 'Placement', type: 'select', options: BANNER_POSITIONS },
          { key: 'is_active', label: 'Active', type: 'checkbox' },
        ]}
        onCreate={async (values) => {
          await createBanner({
            title: String(values.title),
            subtitle: values.subtitle ? String(values.subtitle) : undefined,
            image_url: String(values.image_url),
            link_url: values.link_url ? String(values.link_url) : undefined,
            position: String(values.position || 'home_hero'),
            is_active: Boolean(values.is_active),
          }).unwrap()
        }}
        onUpdate={async (row, values) => {
          await updateBanner({
            bannerId: row.id,
            data: {
              title: String(values.title),
              subtitle: values.subtitle ? String(values.subtitle) : undefined,
              image_url: String(values.image_url),
              link_url: values.link_url ? String(values.link_url) : undefined,
              position: String(values.position || 'home_hero'),
              is_active: Boolean(values.is_active),
            },
          }).unwrap()
        }}
        onDelete={async (id) => {
          await deleteBanner(id).unwrap()
        }}
      />
    </AdminShell>
  )
}
