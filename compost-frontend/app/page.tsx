import { DashboardHeader } from "@/components/dashboard/header"
import { StatsBar } from "@/components/dashboard/stats-bar"
import { SubmissionCard } from "@/components/dashboard/submission-card"
import { LeaderboardCard } from "@/components/dashboard/leaderboard-card"
import { Leaf } from "lucide-react"

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Page Title */}
        <div className="mb-6">
          <h2
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Dashboard
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your composting impact and compare with the community.
          </p>
        </div>

        {/* Stats Row */}
        <div className="mb-6">
          <StatsBar />
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <SubmissionCard />
          </div>
          <div className="lg:col-span-3">
            <LeaderboardCard />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-10 flex items-center justify-center gap-1.5 border-t border-border pt-6 text-xs text-muted-foreground">
          <Leaf className="size-3.5 text-primary" />
          <span>Proof of Composting</span>
          <span className="mx-1">{"·"}</span>
          <span>Making composting verifiable, one proof at a time.</span>
        </footer>
      </main>
    </div>
  )
}
