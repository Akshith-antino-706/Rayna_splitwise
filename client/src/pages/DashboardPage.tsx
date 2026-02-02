import {
  useDashboardStats,
  useDashboardRecentPayments,
  useDashboardUpcomingTrips,
} from "@/hooks/use-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  MapPin,
  Users,
  TrendingUp,
  Wallet,
  CheckCircle,
  Clock,
  XCircle,
  Plane,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: recentPayments, isLoading: paymentsLoading } =
    useDashboardRecentPayments(10);
  const { data: upcomingTrips, isLoading: tripsLoading } =
    useDashboardUpcomingTrips(5);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Plane className="h-8 w-8 text-sky-500 animate-float" />
            <span className="text-gradient">Dashboard</span>
          </h1>
          <p className="text-muted-foreground">
            Welcome to Rayna College Trip Planner - Your gateway to amazing adventures! ✈️
          </p>
        </div>
      </div>

      {/* Stats Cards Row 1 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 stagger-children">
        <Card className="hover-lift border-l-4 border-l-violet-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-violet-100 to-transparent rounded-bl-full" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Schools</CardTitle>
            <div className="h-10 w-10 rounded-full bg-violet-100 flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-violet-600" />
            </div>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-3xl font-bold text-violet-600">{stats?.totalSchools}</div>
                <p className="text-xs text-muted-foreground">
                  Active schools in system
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover-lift border-l-4 border-l-teal-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-teal-100 to-transparent rounded-bl-full" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trips</CardTitle>
            <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-teal-600" />
            </div>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-3xl font-bold text-teal-600">{stats?.totalTrips}</div>
                <p className="text-xs text-muted-foreground">Scheduled adventures</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover-lift border-l-4 border-l-sky-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-sky-100 to-transparent rounded-bl-full" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <div className="h-10 w-10 rounded-full bg-sky-100 flex items-center justify-center">
              <Users className="h-5 w-5 text-sky-600" />
            </div>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-3xl font-bold text-sky-600">{stats?.totalStudents}</div>
                <p className="text-xs text-muted-foreground">
                  Registered adventurers
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover-lift border-l-4 border-l-emerald-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-emerald-100 to-transparent rounded-bl-full" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-3xl font-bold text-emerald-600">
                  {stats?.collectionRate}%
                </div>
                <p className="text-xs text-muted-foreground">
                  {stats?.paid || 0} of {stats?.totalPayments || 0} payments
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stats Cards Row 2 - Financial */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 stagger-children">
        <Card className="hover-lift bg-gradient-to-br from-sky-50 to-white border-sky-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">💰 Total Amount</CardTitle>
            <Wallet className="h-5 w-5 text-sky-600" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold text-money text-sky-700">
                  {formatCurrency(stats?.totalAmount || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Expected collection
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover-lift bg-gradient-to-br from-emerald-50 to-white border-emerald-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">✅ Collected</CardTitle>
            <CheckCircle className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold text-money text-emerald-600">
                  {formatCurrency(stats?.collectedAmount || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Successfully received
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover-lift bg-gradient-to-br from-amber-50 to-white border-amber-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">⏳ Pending</CardTitle>
            <Clock className="h-5 w-5 text-amber-600" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold text-amber-600">
                  {stats?.pendingPayments}
                </div>
                <p className="text-xs text-muted-foreground">Awaiting payment</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover-lift bg-gradient-to-br from-rose-50 to-white border-rose-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">❌ Failed</CardTitle>
            <XCircle className="h-5 w-5 text-rose-600" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold text-rose-600">
                  {stats?.failedPayments}
                </div>
                <p className="text-xs text-muted-foreground">Needs attention</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid gap-4 lg:grid-cols-3 animate-slide-up">
        {/* Recent Payments */}
        <Card className="lg:col-span-2 hover-glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>💳</span> Recent Payments
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Latest payment activities
            </p>
          </CardHeader>
          <CardContent>
            {paymentsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                ))}
              </div>
            ) : recentPayments && recentPayments.length > 0 ? (
              <div className="space-y-3">
                {recentPayments.map((payment, index) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-sky-50/50 transition-all duration-300 border border-transparent hover:border-sky-200"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div>
                      <p className="text-sm font-medium">
                        Payment #{payment.id.substring(0, 8)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-semibold text-sky-600">{formatCurrency(payment.amount)}</span> USD
                      </p>
                    </div>
                    <Badge
                      className={`flex items-center gap-1 ${
                        payment.status === "PAID"
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                          : payment.status === "FAILED"
                          ? "bg-rose-100 text-rose-700 hover:bg-rose-100"
                          : "bg-amber-100 text-amber-700 hover:bg-amber-100"
                      }`}
                    >
                      {payment.status === "PAID" ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : payment.status === "FAILED" ? (
                        <XCircle className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {payment.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No recent payments</p>
                <p className="text-xs text-muted-foreground mt-1">Payments will appear here once created</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Trips */}
        <Card className="hover-glow bg-gradient-to-br from-sky-50/50 to-teal-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>🗺️</span> Upcoming Adventures
            </CardTitle>
            <p className="text-sm text-muted-foreground">Next scheduled trips</p>
          </CardHeader>
          <CardContent>
            {tripsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : upcomingTrips && upcomingTrips.length > 0 ? (
              <div className="space-y-3">
                {upcomingTrips.map((trip, index) => (
                  <div
                    key={trip.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/70 hover:bg-white transition-all duration-300 shadow-sm hover:shadow-md"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-teal-500 text-white">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{trip.name}</p>
                        <p className="text-xs text-muted-foreground">
                          📅 {formatDate(trip.departureDate)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-sky-600">
                      {formatCurrency(trip.costPerStudent)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Plane className="h-12 w-12 text-sky-300 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No upcoming trips</p>
                <p className="text-xs text-muted-foreground mt-1">Plan your next adventure!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
