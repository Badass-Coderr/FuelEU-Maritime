import React, { useEffect, useState } from 'react'
import { getBanking, bankCredits, applyBank, BankRecord } from '../infrastructure/api'
import { getComplianceCB } from '../infrastructure/api'

export default function BankingTab() {
  const [rows, setRows] = useState<BankRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [kpis, setKpis] = useState<{ cb_before: number; applied: number; cb_after: number } | null>(null)
  const [routeId, setRouteId] = useState('')
  const [amount, setAmount] = useState<number>(0)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const data = await getBanking()
      setRows(data)
      const k = await getComplianceCB(new Date().getFullYear())
      setKpis(k)
    } catch (err) {
      console.error('Failed to fetch banking', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const handleBank = async () => {
    try {
      // disable if cb_before <= 0
      if (kpis && kpis.cb_before <= 0) {
        alert('No positive CB available to bank for the selected year')
        return
      }
      await bankCredits(routeId, amount)
      setRouteId('')
      setAmount(0)
      await fetchAll()
    } catch (err: any) {
      alert('Failed to bank credits: ' + err.message)
    }
  }

  const handleApply = async (id: number) => {
    const target = prompt('Enter routeId to apply credits to:')
    if (!target) return
    try {
      const resp = await applyBank(id, target)
      // show KPIs update and refresh
      await fetchAll()
      alert(`Applied ${resp.amount} credits to ${resp.appliedTo}`)
    } catch (err: any) {
      alert('Failed to apply credits: ' + err.message)
    }
  }

  return (
    <div>
      <h2 className="text-lg font-medium mb-4">Banking</h2>
      <div className="mb-4 flex gap-2">
        <input className="border p-1" placeholder="routeId" value={routeId} onChange={(e) => setRouteId(e.target.value)} />
        <input className="border p-1 w-32" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={handleBank}>
          Bank Credits
        </button>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="overflow-auto">
          {kpis && (
            <div className="mb-4">
              <strong>KPIs:</strong> cb_before: {kpis.cb_before.toFixed(2)}, applied: {kpis.applied.toFixed(2)}, cb_after: {kpis.cb_after.toFixed(2)}
            </div>
          )}
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2 border">id</th>
                <th className="p-2 border">routeId</th>
                <th className="p-2 border">year</th>
                <th className="p-2 border">amount</th>
                <th className="p-2 border">applied</th>
                <th className="p-2 border">actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={`odd:bg-white even:bg-gray-50`}> 
                  <td className="p-2 border">{r.id}</td>
                  <td className="p-2 border">{r.routeId}</td>
                  <td className="p-2 border">{r.year}</td>
                  <td className="p-2 border">{r.amount}</td>
                  <td className="p-2 border">{r.applied ? `Yes → ${r.appliedTo}` : 'No'}</td>
                  <td className="p-2 border">
                    <button disabled={!!r.applied} onClick={() => handleApply(r.id)} className="px-2 py-1 bg-green-600 text-white rounded">
                      Apply
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
