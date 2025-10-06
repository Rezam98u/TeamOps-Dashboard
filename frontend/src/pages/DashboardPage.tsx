import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { fetchKpiValues, useKpis } from '../hooks/useKpis'
import KpiLineChart from '../components/KpiLineChart'
import StatCard from '../components/StatCard'
import PageHeader from '../components/PageHeader'
import { Card, CardContent, CardHeader } from '../components/ui/card'

export default function DashboardPage() {
	const { user, accessToken } = useAuth()
	const [series, setSeries] = useState<{ date: string; value: number }[]>([])
	const { data: kpis } = useKpis('')
	const [selectedKpiId, setSelectedKpiId] = useState<string | null>(null)

	useEffect(() => {
		let active = true
		;(async () => {
			try {
				const envId = import.meta.env.VITE_DEMO_KPI_ID as string | undefined
				const candidateIds = [selectedKpiId, envId, ...kpis.map((k) => k.id)].filter(Boolean) as string[]
				for (const id of candidateIds) {
					try {
						const values = await fetchKpiValues(id, accessToken || undefined)
						if (values.length > 0) {
							if (active) setSeries(values.map((v) => ({ date: v.date.slice(0, 10), value: v.value })))
							if (!selectedKpiId) setSelectedKpiId(id)
							return
						}
					} catch {
						// try next id
					}
				}
			} catch {
				// ignore
			}
		})()
		return () => { active = false }
	}, [accessToken, kpis, selectedKpiId])

	const summary = useMemo(() => {
		if (series.length === 0) return { latest: '-', count: 0, avg: '-' }
		const latest = series[0]?.value ?? 0
		const count = series.length
		const avg = (series.reduce((a, b) => a + b.value, 0) / count).toFixed(2)
		return { latest, count, avg }
	}, [series])

	return (
		<div className="min-h-screen">
			<PageHeader title="Dashboard" />
			<div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
				<p className="text-sm text-gray-600">Welcome, {user?.firstName} {user?.lastName}</p>
				<div className="flex items-center gap-3">
					<select
						className="border rounded px-2 py-1 text-sm"
						value={selectedKpiId || ''}
						onChange={(e) => setSelectedKpiId(e.target.value || null)}
					>
						<option value="">Auto-select KPI with data</option>
						{kpis.map((k) => (
							<option key={k.id} value={k.id}>{k.name}</option>
						))}
					</select>
				</div>

				{series.length === 0 ? (
					<Card>
						<CardContent>
							<div className="flex items-center justify-center h-64 text-sm text-gray-500">No KPI data yet. Add values to see charts.</div>
						</CardContent>
					</Card>
				) : (
					<div className="space-y-6">
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
							<StatCard title="Latest" value={summary.latest} />
							<StatCard title="Data Points" value={summary.count} />
							<StatCard title="Average" value={summary.avg} />
						</div>
						<Card>
							<CardHeader className="flex items-center justify-between">
								<div className="text-sm font-medium">KPI Trend</div>
							</CardHeader>
							<CardContent>
								<KpiLineChart data={series} />
							</CardContent>
						</Card>
					</div>
				)}
			</div>
		</div>
	)
}


