import React, { useEffect, useState } from 'react'
import { getAdjustedCB, createPool, AdjustedRow } from '../infrastructure/api'

export default function PoolsTab() {
  const [rows, setRows] = useState<AdjustedRow[]>([])
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [year, setYear] = useState<number>(new Date().getFullYear())
  const [preview, setPreview] = useState<any | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const data = await getAdjustedCB(year)
      setRows(data)
      setSelected({})
      setPreview(null)
    } catch (err) {
      console.error('Failed to fetch adjusted CB', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [year])

  const toggle = (routeId: string) => {
    setSelected((s) => ({ ...s, [routeId]: !s[routeId] }))
  }

  const computePreview = () => {
    const members = rows.filter((r) => selected[r.routeId])
    const poolSum = members.reduce((s, m) => s + m.cb_before, 0)
    // naive allocation used on server; show before/after
    // if poolSum < 0 invalid
    if (poolSum < 0) {
      setPreview({ valid: false, poolSum, members })
      return
    }
    // allocate: deficits take from surpluses proportionally (server logic)
    const sur = members.filter((m) => m.cb_before > 0).map((m) => ({ ...m, cb_after: m.cb_before }))
    const def = members.filter((m) => m.cb_before < 0).map((m) => ({ ...m, cb_after: m.cb_before }))
    for (const d of def) {
      let need = -d.cb_after
      for (const s of sur) {
        if (need <= 0) break
        const give = Math.min(s.cb_after, need)
        s.cb_after -= give
        d.cb_after += give
        need -= give
      }
    }
    const membersFinal = members.map((m) => {
      const s = sur.find((x) => x.routeId === m.routeId)
      const d = def.find((x) => x.routeId === m.routeId)
      return { routeId: m.routeId, cb_before: m.cb_before, cb_after: s ? s.cb_after : d ? d.cb_after : m.cb_before }
    })
    setPreview({ valid: true, poolSum, members: membersFinal })
  }

  const handleCreate = async () => {
    const members = rows.filter((r) => selected[r.routeId]).map((r) => r.routeId)
    if (members.length === 0) return
    try {
      const res = await createPool(year, members)
      alert(`Pool created id=${res.id} poolSum=${res.poolSum.toFixed(2)}`)
      fetchAll()
    } catch (err: any) {
      alert('Failed to create pool: ' + err.message)
    }
  }

  return (
    <div>
      <h2 className="text-lg font-medium mb-4">Pooling</h2>
      <div className="mb-4 flex gap-2 items-center">
        <label>Year:</label>
        <input className="border p-1 w-24" type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
        <button className="px-2 py-1 bg-gray-200 rounded" onClick={computePreview}>
          Preview
        </button>
        <button className="px-2 py-1 bg-blue-600 text-white rounded" onClick={handleCreate} disabled={!preview || !preview.valid}>
          Create Pool
        </button>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div>
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2 border">select</th>
                <th className="p-2 border">routeId</th>
                <th className="p-2 border">cb_before</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.routeId} className="odd:bg-white even:bg-gray-50">
                  <td className="p-2 border text-center">
                    <input type="checkbox" checked={!!selected[r.routeId]} onChange={() => toggle(r.routeId)} />
                  </td>
                  <td className="p-2 border">{r.routeId}</td>
                  <td className="p-2 border">{r.cb_before.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {preview && (
            <div className="mt-4">
              <div>
                Pool Sum: <span className={preview.poolSum < 0 ? 'text-red-600' : 'text-green-600'}>{preview.poolSum.toFixed(2)}</span>
              </div>
              <div className="mt-2">
                <table className="w-full table-auto border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className="p-2 border">routeId</th>
                      <th className="p-2 border">cb_before</th>
                      <th className="p-2 border">cb_after</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.members.map((m: any) => (
                      <tr key={m.routeId} className="odd:bg-white even:bg-gray-50">
                        <td className="p-2 border">{m.routeId}</td>
                        <td className="p-2 border">{m.cb_before.toFixed(2)}</td>
                        <td className="p-2 border">{m.cb_after.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
