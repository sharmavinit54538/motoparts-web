'use client'

import { AdminShell } from '@/components/admin/AdminShell'
import { AdminCrudTable } from '@/components/admin/AdminCrudTable'
import { formatCurrency } from '@/lib/utils'
import { useAppSelector } from '@/redux/hooks'
import {
  useAdminCreatePostcodeMutation,
  useAdminCreateShippingZoneMutation,
  useAdminDeletePostcodeMutation,
  useAdminDeleteShippingZoneMutation,
  useAdminListPostcodesQuery,
  useAdminListShippingZonesQuery,
  useAdminUpdateShippingZoneMutation,
} from '@/redux/api'

interface ShippingZoneRow {
  id: string
  name: string
  base_shipping_cost: number
  free_shipping_threshold: number
  express_shipping_cost: number
  cod_available: boolean
  is_active: boolean
}

interface PostcodeRow {
  id: string
  pincode: string
  city: string
  state: string
  cod_available: boolean
  is_serviceable: boolean
}

export default function AdminShippingPage() {
  const user = useAppSelector((s) => s.auth.user)
  const skip = user?.role !== 'admin'

  const { data: zones = [], isLoading: loadingZones, refetch: refetchZones } = useAdminListShippingZonesQuery(undefined, { skip })
  const [createZone] = useAdminCreateShippingZoneMutation()
  const [updateZone] = useAdminUpdateShippingZoneMutation()
  const [deleteZone] = useAdminDeleteShippingZoneMutation()

  const { data: postcodes = [], isLoading: loadingPins, refetch: refetchPins } = useAdminListPostcodesQuery(undefined, { skip })
  const [createPostcode] = useAdminCreatePostcodeMutation()
  const [deletePostcode] = useAdminDeletePostcodeMutation()

  const zoneRows: ShippingZoneRow[] = zones.map((z) => ({
    id: String(z.id),
    name: String(z.name || ''),
    base_shipping_cost: Number(z.base_shipping_cost ?? 99),
    free_shipping_threshold: Number(z.free_shipping_threshold ?? 1999),
    express_shipping_cost: Number(z.express_shipping_cost ?? 149),
    cod_available: Boolean(z.cod_available),
    is_active: z.is_active !== false,
  }))

  const pinRows: PostcodeRow[] = postcodes.map((p) => ({
    id: String(p.pincode || p.id),
    pincode: String(p.pincode || ''),
    city: String(p.city || ''),
    state: String(p.state || ''),
    cod_available: Boolean(p.cod_available),
    is_serviceable: p.is_serviceable !== false,
  }))

  return (
    <AdminShell title="Shipping Zones & PIN Codes">
      <div className="space-y-8">
        <AdminCrudTable<ShippingZoneRow>
          title="Shipping Zones"
          rows={zoneRows}
          loading={loadingZones}
          onRefresh={refetchZones}
          onAddLabel="Add Zone"
          columns={[
            { key: 'name', label: 'Zone Name' },
            { key: 'base_shipping_cost', label: 'Standard', render: (r) => formatCurrency(r.base_shipping_cost) },
            { key: 'express_shipping_cost', label: 'Express', render: (r) => formatCurrency(r.express_shipping_cost) },
            { key: 'free_shipping_threshold', label: 'Free Above', render: (r) => formatCurrency(r.free_shipping_threshold) },
            { key: 'cod_available', label: 'COD', render: (r) => (r.cod_available ? 'Yes' : 'No') },
          ]}
          createFields={[
            { key: 'name', label: 'Zone Name', required: true },
            { key: 'base_shipping_cost', label: 'Standard Cost (INR)', type: 'number', defaultValue: 99 },
            { key: 'express_shipping_cost', label: 'Express Cost (INR)', type: 'number', defaultValue: 149 },
            { key: 'free_shipping_threshold', label: 'Free Shipping Threshold (INR)', type: 'number', defaultValue: 1999 },
            { key: 'cod_available', label: 'COD Available', type: 'checkbox', defaultValue: true },
            { key: 'is_active', label: 'Active', type: 'checkbox', defaultValue: true },
          ]}
          editFields={[
            { key: 'name', label: 'Zone Name', required: true },
            { key: 'base_shipping_cost', label: 'Standard Cost (INR)', type: 'number' },
            { key: 'express_shipping_cost', label: 'Express Cost (INR)', type: 'number' },
            { key: 'free_shipping_threshold', label: 'Free Shipping Threshold (INR)', type: 'number' },
            { key: 'cod_available', label: 'COD Available', type: 'checkbox' },
            { key: 'is_active', label: 'Active', type: 'checkbox' },
          ]}
          onCreate={async (values) => {
            await createZone({
              name: String(values.name),
              base_shipping_cost: Number(values.base_shipping_cost),
              express_shipping_cost: Number(values.express_shipping_cost),
              free_shipping_threshold: Number(values.free_shipping_threshold),
              cod_available: Boolean(values.cod_available),
              is_active: Boolean(values.is_active),
            }).unwrap()
          }}
          onUpdate={async (row, values) => {
            await updateZone({
              zoneId: row.id,
              data: {
                name: String(values.name),
                base_shipping_cost: Number(values.base_shipping_cost),
                express_shipping_cost: Number(values.express_shipping_cost),
                free_shipping_threshold: Number(values.free_shipping_threshold),
                cod_available: Boolean(values.cod_available),
                is_active: Boolean(values.is_active),
              },
            }).unwrap()
          }}
          onDelete={async (id) => {
            await deleteZone(id).unwrap()
          }}
        />

        <AdminCrudTable<PostcodeRow>
          title="Serviceable PIN Codes"
          rows={pinRows}
          loading={loadingPins}
          onRefresh={refetchPins}
          onAddLabel="Add PIN Code"
          columns={[
            { key: 'pincode', label: 'PIN Code' },
            { key: 'city', label: 'City' },
            { key: 'state', label: 'State' },
            { key: 'cod_available', label: 'COD', render: (r) => (r.cod_available ? 'Yes' : 'No') },
            { key: 'is_serviceable', label: 'Serviceable', render: (r) => (r.is_serviceable ? 'Yes' : 'No') },
          ]}
          createFields={[
            { key: 'pincode', label: '6-digit PIN Code', required: true },
            { key: 'city', label: 'City', required: true },
            { key: 'state', label: 'State', required: true },
            { key: 'cod_available', label: 'COD Available', type: 'checkbox', defaultValue: true },
            { key: 'is_serviceable', label: 'Serviceable', type: 'checkbox', defaultValue: true },
          ]}
          onCreate={async (values) => {
            await createPostcode({
              pincode: String(values.pincode).trim(),
              city: String(values.city),
              state: String(values.state),
              cod_available: Boolean(values.cod_available),
              is_serviceable: Boolean(values.is_serviceable),
            }).unwrap()
          }}
          onDelete={async (_id, row) => {
            await deletePostcode(row.pincode).unwrap()
          }}
        />
      </div>
    </AdminShell>
  )
}
