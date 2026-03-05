"use client"

import { useState, useEffect } from "react"
import { Recycle, Users, Award, Scale } from "lucide-react"

export function StatsBar() {
  const [stats, setStats] = useState([
    { label: "Total Composted", value: "0 kg", icon: Scale, description: "Lifetime total" },
    { label: "Submissions", value: "0", icon: Recycle, description: "Verified proofs" },
    { label: "Global Rank", value: "---", icon: Award, description: "Your position" },
    { label: "Points Earned", value: "0", icon: Users, description: "Total points" },
  ])

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/compost/leaderboard')
        const json = await response.json()
        if (json.success) {
          const leaderboard = json.data.leaderboard
          const totalWeight = leaderboard.reduce((acc: number, user: any) => acc + parseFloat(user.total_weight_kg), 0)
          const totalVerified = leaderboard.reduce((acc: number, user: any) => acc + user.verified_submissions, 0)

          setStats([
            { label: "Total Composted", value: `${totalWeight.toFixed(1)} kg`, icon: Scale, description: "Community total" },
            { label: "Submissions", value: totalVerified.toString(), icon: Recycle, description: "Verified proofs" },
            { label: "Global Rank", value: `#${leaderboard.length > 0 ? '1' : '---'}`, icon: Award, description: "Top ranking" },
            { label: "Points Earned", value: leaderboard.length > 0 ? leaderboard[0].total_points.toLocaleString() : "0", icon: Users, description: "Leader points" },
          ])
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      }
    }
    fetchStats()
  }, [])

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent">
            <stat.icon className="size-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
            <p className="text-xl font-bold tracking-tight text-foreground" style={{ fontFamily: 'var(--font-heading)' }}>
              {stat.value}
            </p>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
