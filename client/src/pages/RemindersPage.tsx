import { useState } from "react";
import {
  usePendingReminders,
  useReminderStats,
  useSendReminders,
} from "@/hooks/use-payments";
import { useTripsSimple } from "@/hooks/use-trips";
import { useSchoolsSimple } from "@/hooks/use-schools";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Send,
  Clock,
  Mail,
  Bell,
  AlertTriangle,
  MapPin,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(dateString: string | null | undefined) {
  if (!dateString) return "Never";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDaysPending(createdAt: string) {
  const created = new Date(createdAt);
  const now = new Date();
  const diff = now.getTime() - created.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export default function RemindersPage() {
  const [tripFilter, setTripFilter] = useState<string>("");
  const [schoolFilter, setSchoolFilter] = useState<string>("");
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

  const { toast } = useToast();
  const { data: stats } = useReminderStats();
  const { data: pendingPayments, isLoading } = usePendingReminders();
  const { data: trips } = useTripsSimple();
  const { data: schools } = useSchoolsSimple();
  const sendReminders = useSendReminders();

  const filteredPayments = pendingPayments?.filter((payment) => {
    if (tripFilter && payment.tripId !== tripFilter) return false;
    if (schoolFilter && payment.student?.schoolId !== schoolFilter) return false;
    return true;
  });

  const handleSendReminders = async () => {
    if (selectedPayments.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one payment",
        variant: "destructive",
      });
      return;
    }

    try {
      await sendReminders.mutateAsync({ paymentIds: selectedPayments });
      toast({ title: `📬 Reminders sent to ${selectedPayments.length} students!` });
      setSelectedPayments([]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send reminders",
        variant: "destructive",
      });
    }
  };

  const togglePaymentSelection = (paymentId: string) => {
    setSelectedPayments((prev) =>
      prev.includes(paymentId)
        ? prev.filter((id) => id !== paymentId)
        : [...prev, paymentId]
    );
  };

  const toggleAllPayments = () => {
    if (!filteredPayments) return;
    if (selectedPayments.length === filteredPayments.length) {
      setSelectedPayments([]);
    } else {
      setSelectedPayments(filteredPayments.map((p) => p.id));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Bell className="h-8 w-8 text-amber-500 animate-bounce-slow" />
            <span className="text-gradient">Payment Reminders</span>
          </h1>
          <p className="text-muted-foreground">
            Send reminders to students with pending payments
          </p>
        </div>
        <Button
          onClick={handleSendReminders}
          disabled={sendReminders.isPending || selectedPayments.length === 0}
          className="btn-gradient"
        >
          <Send className="mr-2 h-4 w-4" />
          Send Reminders ({selectedPayments.length})
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 stagger-children">
        <Card className="hover-lift border-l-4 border-l-sky-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center">
              <Clock className="h-4 w-4 text-sky-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-sky-600">{stats?.pending || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting payment</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Link Not Sent</CardTitle>
            <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
              <Mail className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">
              {stats?.linkNotSent || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Need initial link</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-violet-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">No Reminder Yet</CardTitle>
            <div className="h-8 w-8 rounded-full bg-violet-100 flex items-center justify-center">
              <Bell className="h-4 w-4 text-violet-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-violet-600">
              {stats?.noReminderYet || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Never reminded</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-rose-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent (14+ days)</CardTitle>
            <div className="h-8 w-8 rounded-full bg-rose-100 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-rose-600">
              {stats?.urgent || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Payments Table */}
      <Card className="animate-slide-up hover-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>📬</span> Pending Payments
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Select students to send payment reminders. Students with payments
            pending for more than 14 days are marked as urgent.
          </p>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 flex gap-4">
            <Select value={tripFilter || "all"} onValueChange={(v) => setTripFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Trips" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Trips</SelectItem>
                {trips?.map((trip) => (
                  <SelectItem key={trip.id} value={trip.id}>
                    {trip.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={schoolFilter || "all"} onValueChange={(v) => setSchoolFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Schools" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Schools</SelectItem>
                {schools?.map((school) => (
                  <SelectItem key={school.id} value={school.id}>
                    {school.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader className="bg-gradient-to-r from-amber-50 to-rose-50">
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={
                        filteredPayments &&
                        filteredPayments.length > 0 &&
                        selectedPayments.length === filteredPayments.length
                      }
                      onCheckedChange={toggleAllPayments}
                    />
                  </TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Trip</TableHead>
                  <TableHead>Amount Due</TableHead>
                  <TableHead>Link Sent</TableHead>
                  <TableHead>Last Reminder</TableHead>
                  <TableHead>Days Pending</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-4 w-4" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-40" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-16" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filteredPayments && filteredPayments.length > 0 ? (
                  filteredPayments.map((payment, index) => {
                    const daysPending = getDaysPending(payment.createdAt);
                    const isUrgent = daysPending >= 14;

                    return (
                      <TableRow
                        key={payment.id}
                        className="hover:bg-amber-50/50 transition-colors"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <TableCell>
                          <Checkbox
                            checked={selectedPayments.includes(payment.id)}
                            onCheckedChange={() =>
                              togglePaymentSelection(payment.id)
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="flex items-center gap-2">
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white">
                                <Mail className="h-4 w-4" />
                              </div>
                              <p className="font-semibold">
                                {payment.student?.name || "Unknown"}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground ml-10">
                              <Mail className="h-3 w-3 text-amber-500" />
                              {payment.student?.email}
                            </div>
                            {payment.student?.school && (
                              <Badge variant="outline" className="mt-1 ml-10 text-xs bg-violet-50 text-violet-700 border-violet-200">
                                {payment.student.school.name}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-teal-500" />
                            <span className="font-medium">{payment.trip?.name || "Unknown Trip"}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold text-emerald-600">
                            {formatCurrency(payment.amount)}
                          </span>
                        </TableCell>
                        <TableCell>
                          {payment.linkSentAt ? (
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                              {formatDate(payment.linkSentAt)}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                              Not sent
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(payment.lastReminderAt)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={isUrgent
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-sky-50 text-sky-700 border-sky-200"
                            }
                          >
                            {daysPending} days
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <Bell className="h-12 w-12 text-amber-200 mx-auto mb-3" />
                      <p className="text-muted-foreground">
                        No pending payments found
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">All payments are up to date!</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
