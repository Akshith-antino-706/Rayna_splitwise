import { useState } from "react";
import {
  usePaymentsList,
  usePaymentStats,
  useCreateBulkPayments,
  useSendPaymentLink,
} from "@/hooks/use-payments";
import { useTripsSimple } from "@/hooks/use-trips";
import { useSchoolsSimple } from "@/hooks/use-schools";
import { useStudentsForPayments } from "@/hooks/use-students";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Search,
  Send,
  Wallet,
  Clock,
  CheckCircle,
  XCircle,
  MapPin,
  Users,
  FileSpreadsheet,
  Copy,
  Check,
  CreditCard,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PaymentStatus } from "@/types/trippay";
import { Skeleton } from "@/components/ui/skeleton";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(dateString: string | null | undefined) {
  if (!dateString) return "Not sent";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getStatusBadge(status: PaymentStatus) {
  switch (status) {
    case "PAID":
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          <CheckCircle className="mr-1 h-3 w-3" /> Paid
        </Badge>
      );
    case "FAILED":
      return (
        <Badge variant="destructive">
          <XCircle className="mr-1 h-3 w-3" /> Failed
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary">
          <Clock className="mr-1 h-3 w-3" /> Pending
        </Badge>
      );
  }
}

export default function PaymentsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [tripFilter, setTripFilter] = useState<string>("");
  const [schoolFilter, setSchoolFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<string>("");
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [studentSchoolFilter, setStudentSchoolFilter] = useState<string>("");
  const [studentSearch, setStudentSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { toast } = useToast();
  const { data: stats } = usePaymentStats();
  const { data, isLoading } = usePaymentsList({
    page,
    limit: 10,
    status: (statusFilter as PaymentStatus) || undefined,
    tripId: tripFilter || undefined,
    schoolId: schoolFilter || undefined,
  });
  const { data: trips } = useTripsSimple();
  const { data: schools } = useSchoolsSimple();
  const { data: students } = useStudentsForPayments(
    studentSchoolFilter || undefined
  );
  const createBulkPayments = useCreateBulkPayments();
  const sendPaymentLink = useSendPaymentLink();

  const handleCreatePayments = async () => {
    if (!selectedTrip || selectedStudents.length === 0) {
      toast({
        title: "Error",
        description: "Please select a trip and at least one student",
        variant: "destructive",
      });
      return;
    }

    try {
      await createBulkPayments.mutateAsync({
        tripId: selectedTrip,
        studentIds: selectedStudents,
      });
      toast({ title: "💳 Payments created successfully!" });
      setIsModalOpen(false);
      setSelectedTrip("");
      setSelectedStudents([]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create payments",
        variant: "destructive",
      });
    }
  };

  const handleSendLink = async (paymentId: string) => {
    try {
      await sendPaymentLink.mutateAsync(paymentId);
      toast({ title: "✈️ Payment link sent successfully!" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send payment link",
        variant: "destructive",
      });
    }
  };

  const handleCopyLink = async (paymentId: string, paymentLink: string | null) => {
    const link = paymentLink || `https://pay.raynacollege.com/${paymentId}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(paymentId);
      toast({ title: "📋 Payment link copied to clipboard!" });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy link",
        variant: "destructive",
      });
    }
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const toggleAllStudents = () => {
    if (!students) return;
    const filteredStudents = students.filter(
      (s) =>
        s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.email.toLowerCase().includes(studentSearch.toLowerCase())
    );
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudents.map((s) => s.id));
    }
  };

  const filteredStudents = students?.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <CreditCard className="h-8 w-8 text-sky-500 animate-bounce-slow" />
            <span className="text-gradient">Payments</span>
          </h1>
          <p className="text-muted-foreground">
            Track and manage student trip payments
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="btn-gradient"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Payments
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 stagger-children">
        <Card className="hover-lift border-l-4 border-l-sky-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center">
              <Wallet className="h-4 w-4 text-sky-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-sky-600">{stats?.total || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Total payments</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">
              {stats?.pending || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting payment</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid</CardTitle>
            <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">
              {stats?.paid || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Successfully paid</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-rose-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <div className="h-8 w-8 rounded-full bg-rose-100 flex items-center justify-center">
              <XCircle className="h-4 w-4 text-rose-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-rose-600">
              {stats?.failed || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Reconciliation */}
      <Card className="animate-slide-up hover-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>💳</span> Payment Reconciliation
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Track payment status, send links, and copy payment URLs
          </p>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by student or trip..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={tripFilter || "all"} onValueChange={(v) => setTripFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-[150px]">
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
              <SelectTrigger className="w-[150px]">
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
              <TableHeader className="bg-gradient-to-r from-sky-50 to-teal-50">
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Trip</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment Link</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-4 w-40" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-8 w-16" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : data?.data && data.data.length > 0 ? (
                  data.data.map((payment, index) => (
                    <TableRow
                      key={payment.id}
                      className="hover:bg-sky-50/50 transition-colors"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {payment.student?.name || "Unknown"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {payment.student?.email}
                          </p>
                          {payment.student?.school && (
                            <Badge variant="outline" className="mt-1 text-xs bg-sky-50">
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
                        <span className="text-money text-lg font-bold text-sky-600">
                          {formatCurrency(payment.amount)}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopyLink(payment.id, payment.paymentLink)}
                            className={`transition-all duration-300 ${
                              copiedId === payment.id
                                ? 'bg-emerald-100 border-emerald-500 text-emerald-700'
                                : 'hover:bg-sky-50 hover:border-sky-500'
                            }`}
                          >
                            {copiedId === payment.id ? (
                              <>
                                <Check className="mr-1 h-3 w-3" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="mr-1 h-3 w-3" />
                                Copy Link
                              </>
                            )}
                          </Button>
                          {payment.linkSentAt && (
                            <span className="text-xs text-muted-foreground">
                              Sent {formatDate(payment.linkSentAt)}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleSendLink(payment.id)}
                          disabled={sendPaymentLink.isPending}
                          className="bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600"
                        >
                          <Send className="mr-1 h-4 w-4" />
                          Send
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <CreditCard className="h-12 w-12 text-sky-200 mx-auto mb-3" />
                      <p className="text-muted-foreground">No payments found</p>
                      <p className="text-xs text-muted-foreground mt-1">Create payments to start tracking</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Bulk Payments Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-sky-500" />
              Create Bulk Payments
            </DialogTitle>
            <DialogDescription>
              Select students and a trip to create payment records in bulk.
              Supports 1000+ students with lazy loading.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Trip</Label>
              <Select value={selectedTrip} onValueChange={setSelectedTrip}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a trip" />
                </SelectTrigger>
                <SelectContent>
                  {trips?.map((trip) => (
                    <SelectItem key={trip.id} value={trip.id}>
                      {trip.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Tabs defaultValue="select" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="select">
                  <Users className="mr-2 h-4 w-4" />
                  Select Students
                </TabsTrigger>
                <TabsTrigger value="import">
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Import Excel
                </TabsTrigger>
              </TabsList>
              <TabsContent value="select" className="space-y-4">
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search students by name or email..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select
                    value={studentSchoolFilter || "all"}
                    onValueChange={(v) => setStudentSchoolFilter(v === "all" ? "" : v)}
                  >
                    <SelectTrigger className="w-[150px]">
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

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="selectAll"
                      checked={
                        filteredStudents &&
                        filteredStudents.length > 0 &&
                        selectedStudents.length === filteredStudents.length
                      }
                      onCheckedChange={toggleAllStudents}
                    />
                    <label htmlFor="selectAll" className="text-sm font-medium">
                      Select All ({filteredStudents?.length || 0} students)
                    </label>
                  </div>
                  <Badge variant="outline">
                    {selectedStudents.length} selected
                  </Badge>
                </div>

                <div className="border rounded-md max-h-[300px] overflow-y-auto">
                  {filteredStudents?.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center space-x-3 p-3 border-b last:border-b-0 hover:bg-muted/50"
                    >
                      <Checkbox
                        checked={selectedStudents.includes(student.id)}
                        onCheckedChange={() => toggleStudentSelection(student.id)}
                      />
                      <div className="flex-1">
                        <p className="font-medium">
                          {student.name}
                          <Badge variant="outline" className="ml-2 text-xs">
                            {student.school?.name}
                          </Badge>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {student.email}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="import" className="py-8 text-center">
                <FileSpreadsheet className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-sm text-muted-foreground">
                  Coming soon: Import students from Excel
                </p>
              </TabsContent>
            </Tabs>
          </div>
          <DialogFooter>
            <Button
              onClick={handleCreatePayments}
              disabled={
                createBulkPayments.isPending ||
                !selectedTrip ||
                selectedStudents.length === 0
              }
              className="bg-gradient-to-r from-sky-500 to-teal-500 text-white"
            >
              Create {selectedStudents.length} Payments
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
