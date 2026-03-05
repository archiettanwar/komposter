"use client"

import { useState, useEffect } from "react"
import { Trophy, Medal, ArrowUpRight, Crown } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

interface LeaderboardUser {
  rank: number
  user_id: string
  display_name: string
  avatar_url?: string
  total_points: number
  total_weight_kg: string
  verified_submissions: number
}

const avatarColors = [
  "bg-primary text-primary-foreground",
  "bg-chart-2 text-primary-foreground",
  "bg-chart-3 text-primary-foreground",
  "bg-muted-foreground/30 text-foreground",
  "bg-muted-foreground/20 text-foreground",
  "bg-muted-foreground/20 text-foreground",
  "bg-muted-foreground/20 text-foreground",
]

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="flex size-8 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <Crown className="size-4" />
      </div>
    )
  }
  if (rank === 2) {
    return (
      <div className="flex size-8 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <Medal className="size-4" />
      </div>
    )
  }
  if (rank === 3) {
    return (
      <div className="flex size-8 items-center justify-center rounded-full bg-orange-100 text-orange-700">
        <Medal className="size-4" />
      </div>
    )
  }
  return (
    <div className="flex size-8 items-center justify-center rounded-full text-sm font-semibold text-muted-foreground">
      {rank}
    </div>
  )
}

export function LeaderboardCard() {
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/compost/leaderboard')
        const json = await response.json()
        if (json.success) {
          setLeaderboardData(json.data.leaderboard)
        }
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [])
  return (
    <Card className="flex flex-col overflow-hidden border-border shadow-sm">
      <CardHeader className="border-b border-border bg-card pb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Trophy className="size-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base" style={{ fontFamily: 'var(--font-heading)' }}>
              Global Leaderboard
            </CardTitle>
            <CardDescription className="text-xs">
              Top composters ranked by verified weight
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-0 p-0">
        {/* Column headers */}
        <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-5 py-2.5 text-xs font-medium text-muted-foreground">
          <span className="w-8 text-center">Rank</span>
          <span className="flex-1">Composter</span>
          <span className="hidden w-24 text-right sm:block">Weight</span>
          <span className="w-20 text-right">Points</span>
        </div>

        {/* Leaderboard rows */}
        <div className="divide-y divide-border">
          {loading ? (
            <div className="p-10 text-center text-sm text-muted-foreground">Loading leaderboard...</div>
          ) : leaderboardData.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">No submissions yet. Be the first!</div>
          ) : (
            leaderboardData.map((user, index) => (
              <div
                key={user.user_id}
                className={`group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-accent/50 ${user.rank <= 3 ? "bg-accent/20" : ""
                  }`}
              >
                <RankBadge rank={user.rank} />

                <div className="flex flex-1 items-center gap-3">
                  <Avatar className="size-9 ring-2 ring-border">
                    <AvatarFallback className={`text-xs font-semibold ${avatarColors[index % avatarColors.length]}`}>
                      {user.display_name
                        ? user.display_name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                        : "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.display_name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.verified_submissions} verified proofs
                    </p>
                  </div>
                </div>

                <div className="hidden w-24 text-right sm:block">
                  <p className="text-sm font-semibold text-foreground">
                    {parseFloat(user.total_weight_kg).toLocaleString("en-US")} kg
                  </p>
                </div>

                <div className="w-20 text-right">
                  <Badge
                    variant={user.rank <= 3 ? "default" : "secondary"}
                    className="tabular-nums"
                  >
                    {user.total_points.toLocaleString("en-US")}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="mt-auto border-t border-border bg-muted/30 px-5 py-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Your position: <span className="font-semibold text-foreground">#12</span> of 2,341
            </p>
            <button className="flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/80">
              View all rankings
              <ArrowUpRight className="size-3" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
