import { useState } from "react";
import {
  useTripsList,
  useCreateTrip,
  useUpdateTrip,
  useDeleteTrip,
} from "@/hooks/use-trips";
import { tripsApi } from "@/api/trips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  MapPin,
  Calendar,
  DollarSign,
  Plane,
  Clock,
  CheckCircle,
  XCircle,
  Download,
  CreditCard,
  CalendarDays,
  Trash,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { TripDTO, CreateTripRequest, TripStatus, EmiType, EmiScheduleItem } from "@/types/trippay";
import { Skeleton } from "@/components/ui/skeleton";

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

function formatDateRange(start: string, end: string) {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const startMonth = startDate.toLocaleDateString("en-US", { month: "short" });
  const endMonth = endDate.toLocaleDateString("en-US", { month: "short" });
  const startDay = startDate.getDate();
  const endDay = endDate.getDate();
  const startYear = startDate.getFullYear();
  const endYear = endDate.getFullYear();

  // Compact format: "Feb 9-19, 2026" or "Feb 9 - Mar 5, 2026"
  if (startYear === endYear) {
    if (startMonth === endMonth) {
      return `${startMonth} ${startDay}-${endDay}, ${startYear}`;
    }
    return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${startYear}`;
  }
  return `${startMonth} ${startDay}, ${startYear} - ${endMonth} ${endDay}, ${endYear}`;
}

function getStatusBadge(status: TripStatus) {
  switch (status) {
    case "UPCOMING":
      return (
        <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Upcoming
        </Badge>
      );
    case "ONGOING":
      return (
        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 flex items-center gap-1">
          <Plane className="h-3 w-3" />
          Ongoing
        </Badge>
      );
    case "COMPLETED":
      return (
        <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100 flex items-center gap-1">
          <CheckCircle className="h-3 w-3" />
          Completed
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 flex items-center gap-1">
          <XCircle className="h-3 w-3" />
          Cancelled
        </Badge>
      );
    default:
      return <Badge>{status}</Badge>;
  }
}

export default function TripsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<TripDTO | null>(null);
  const [formData, setFormData] = useState<CreateTripRequest>({
    bookingId: "",
    name: "",
    destination: "",
    description: "",
    departureDate: "",
    returnDate: "",
    costPerStudent: 0,
    currency: "USD",
    emiEnabled: false,
    emiMonths: null,
    emiType: "MONTHLY",
    emiSchedule: null,
  });
  const [customEmiMonths, setCustomEmiMonths] = useState<string>("");
  const [dateWiseMode, setDateWiseMode] = useState<"manual" | "auto">("manual");
  const [autoInstallments, setAutoInstallments] = useState<number>(3);
  const [autoIntervalDays, setAutoIntervalDays] = useState<number>(7);
  const [autoStartDate, setAutoStartDate] = useState<string>("");
  const [manualSchedule, setManualSchedule] = useState<EmiScheduleItem[]>([]);
  const [downloadingTripId, setDownloadingTripId] = useState<string | null>(null);

  const { toast } = useToast();
  const { data, isLoading } = useTripsList({ page, limit: 10, search });
  const createTrip = useCreateTrip();
  const updateTrip = useUpdateTrip();
  const deleteTrip = useDeleteTrip();

  const openModal = (trip?: TripDTO) => {
    if (trip) {
      setEditingTrip(trip);
      setFormData({
        bookingId: trip.bookingId || "",
        name: trip.name,
        destination: trip.destination,
        description: trip.description || "",
        departureDate: trip.departureDate.split("T")[0],
        returnDate: trip.returnDate.split("T")[0],
        costPerStudent: trip.costPerStudent,
        currency: trip.currency,
        emiEnabled: trip.emiEnabled || false,
        emiMonths: trip.emiMonths || null,
        emiType: trip.emiType || "MONTHLY",
        emiSchedule: trip.emiSchedule || null,
      });
      if (trip.emiMonths && ![3, 4].includes(trip.emiMonths)) {
        setCustomEmiMonths(trip.emiMonths.toString());
      } else {
        setCustomEmiMonths("");
      }
      if (trip.emiSchedule && trip.emiSchedule.length > 0) {
        setManualSchedule(trip.emiSchedule);
      } else {
        setManualSchedule([]);
      }
      setDateWiseMode("manual");
    } else {
      setEditingTrip(null);
      setFormData({
        bookingId: "",
        name: "",
        destination: "",
        description: "",
        departureDate: "",
        returnDate: "",
        costPerStudent: 0,
        currency: "USD",
        emiEnabled: false,
        emiMonths: null,
        emiType: "MONTHLY",
        emiSchedule: null,
      });
      setCustomEmiMonths("");
      setManualSchedule([]);
      setDateWiseMode("manual");
      setAutoInstallments(3);
      setAutoIntervalDays(7);
      setAutoStartDate("");
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTrip(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Sanitize form data before sending
      const sanitizedData: CreateTripRequest = {
        name: formData.name,
        destination: formData.destination,
        departureDate: formData.departureDate,
        returnDate: formData.returnDate,
        costPerStudent: formData.costPerStudent,
        currency: formData.currency || "USD",
        bookingId: formData.bookingId?.trim() || null,
        description: formData.description?.trim() || null,
        emiEnabled: formData.emiEnabled || false,
      };

      if (sanitizedData.emiEnabled) {
        sanitizedData.emiType = formData.emiType || "MONTHLY";

        if (formData.emiType === "MONTHLY") {
          sanitizedData.emiMonths = formData.emiMonths || null;
          sanitizedData.emiSchedule = null;
        } else if (formData.emiType === "CUSTOM_DATEWISE") {
          sanitizedData.emiMonths = null;
          // Filter out incomplete schedule items
          const validSchedule = (formData.emiSchedule || []).filter(
            (item) => item.date && item.amount > 0
          );
          sanitizedData.emiSchedule = validSchedule.length > 0 ? validSchedule : null;
        }
      } else {
        sanitizedData.emiMonths = null;
        sanitizedData.emiType = null;
        sanitizedData.emiSchedule = null;
      }

      if (editingTrip) {
        await updateTrip.mutateAsync({ id: editingTrip.id, data: sanitizedData });
        toast({ title: "Trip updated successfully!" });
      } else {
        await createTrip.mutateAsync(sanitizedData);
        toast({ title: "Trip created successfully!" });
      }
      closeModal();
    } catch (error: any) {
      console.error("Trip save error:", error);
      // Show specific validation errors if available
      const errors = error?.errors;
      let description = "Failed to save trip";
      if (errors && Array.isArray(errors) && errors.length > 0) {
        description = errors.map((e: any) => `${e.field}: ${e.message}`).join(", ");
      } else if (error?.message) {
        description = error.message;
      }
      toast({
        title: "Error",
        description,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this trip?")) {
      try {
        await deleteTrip.mutateAsync(id);
        toast({ title: "Trip deleted successfully" });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete trip",
          variant: "destructive",
        });
      }
    }
  };

  // Calculate stats
  const upcomingCount = data?.data?.filter((t) => t.status === "UPCOMING").length || 0;
  const ongoingCount = data?.data?.filter((t) => t.status === "ONGOING").length || 0;
  const totalRevenue = data?.data?.reduce((acc, t) => acc + t.costPerStudent * (t.paymentsCount || 0), 0) || 0;

  // Excel download function - downloads student-wise payment details with installment breakdown
  const downloadExcel = async (trip: TripDTO) => {
    setDownloadingTripId(trip.id);
    try {
      // Fetch trip with payment details
      const tripDetails = await tripsApi.getTrip(trip.id) as TripDTO & { payments?: Array<{
        id: string;
        amount: number;
        status: string;
        paymentLink?: string | null;
        linkSentAt?: string | null;
        paidAt?: string | null;
        student?: {
          id: string;
          name: string;
          email: string;
          school?: {
            id: string;
            name: string;
          };
        };
      }> };

      const payments = tripDetails.payments || [];

      if (payments.length === 0) {
        toast({
          title: "No payments found",
          description: "This trip has no payment records to download.",
          variant: "destructive",
        });
        return;
      }

      // Get EMI schedule from trip details
      const emiSchedule = tripDetails.emiSchedule || [];
      const hasCustomEmi = tripDetails.emiType === "CUSTOM_DATEWISE" && emiSchedule.length > 0;
      const hasMonthlyEmi = tripDetails.emiEnabled && tripDetails.emiMonths && tripDetails.emiMonths > 0;

      // Generate monthly EMI schedule if monthly EMI is enabled
      let monthlySchedule: { date: string; amount: number }[] = [];
      if (hasMonthlyEmi && tripDetails.emiMonths) {
        const monthlyAmount = trip.costPerStudent / tripDetails.emiMonths;
        const startDate = new Date();
        for (let i = 0; i < tripDetails.emiMonths; i++) {
          const date = new Date(startDate);
          date.setMonth(date.getMonth() + i);
          monthlySchedule.push({
            date: date.toISOString().split("T")[0],
            amount: Math.round(monthlyAmount * 100) / 100,
          });
        }
      }

      const effectiveSchedule = hasCustomEmi ? emiSchedule : monthlySchedule;

      // Calculate summary
      const totalAmount = payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const paidAmount = payments.filter(p => p.status === "PAID").reduce((sum, p) => sum + Number(p.amount), 0);
      const pendingAmount = totalAmount - paidAmount;
      const paidCount = payments.filter(p => p.status === "PAID").length;
      const pendingCount = payments.filter(p => p.status === "PENDING").length;

      // Build CSV content
      const csvLines: string[] = [];

      // Trip Info Section
      csvLines.push(`"TRIP PAYMENT REPORT"`);
      csvLines.push("");
      csvLines.push(`"Trip Name:","${trip.name}"`);
      csvLines.push(`"Booking ID:","${trip.bookingId || 'N/A'}"`);
      csvLines.push(`"Destination:","${trip.destination}"`);
      csvLines.push(`"Trip Dates:","${trip.departureDate.split("T")[0]} to ${trip.returnDate.split("T")[0]}"`);
      csvLines.push(`"Cost per Student:","${formatCurrency(trip.costPerStudent, trip.currency)}"`);
      csvLines.push("");

      // EMI/Installment Schedule Section
      if (effectiveSchedule.length > 0) {
        csvLines.push(`"PAYMENT SCHEDULE (${hasCustomEmi ? 'Custom Date-wise' : 'Monthly'})"`);
        csvLines.push(`"Installment No.","Due Date","Amount"`);
        effectiveSchedule.forEach((item, index) => {
          csvLines.push(`"${index + 1}","${item.date}","${formatCurrency(item.amount, trip.currency)}"`);
        });
        csvLines.push(`"","Total:","${formatCurrency(effectiveSchedule.reduce((sum, i) => sum + i.amount, 0), trip.currency)}"`);
        csvLines.push("");
      }

      // Summary Section
      csvLines.push(`"COLLECTION SUMMARY"`);
      csvLines.push(`"Total Students:","${payments.length}"`);
      csvLines.push(`"Paid:","${paidCount}"`);
      csvLines.push(`"Pending:","${pendingCount}"`);
      csvLines.push(`"Total Amount:","${formatCurrency(totalAmount, trip.currency)}"`);
      csvLines.push(`"Collected:","${formatCurrency(paidAmount, trip.currency)}"`);
      csvLines.push(`"Pending Amount:","${formatCurrency(pendingAmount, trip.currency)}"`);
      csvLines.push("");

      // Student Payment Details Section
      csvLines.push(`"STUDENT PAYMENT DETAILS"`);

      // Create dynamic headers based on installments
      const baseHeaders = ["S.No", "Student Name", "Email", "School", "Total Amount"];

      if (effectiveSchedule.length > 0) {
        // Add installment columns
        effectiveSchedule.forEach((item, index) => {
          baseHeaders.push(`Inst ${index + 1} (${item.date})`);
        });
      }

      baseHeaders.push("Payment Status", "Paid Date");
      csvLines.push(baseHeaders.map(h => `"${h}"`).join(","));

      // Create rows for each student
      payments.forEach((payment, index) => {
        const row: (string | number)[] = [
          index + 1,
          payment.student?.name || "N/A",
          payment.student?.email || "N/A",
          payment.student?.school?.name || "N/A",
          formatCurrency(Number(payment.amount), trip.currency),
        ];

        // Add installment status columns
        if (effectiveSchedule.length > 0) {
          // For each installment, show status based on payment
          const isPaid = payment.status === "PAID";
          const paidDate = payment.paidAt ? new Date(payment.paidAt) : null;

          effectiveSchedule.forEach((item) => {
            const installmentDate = new Date(item.date);
            const today = new Date();

            if (isPaid) {
              row.push(`PAID - ${formatCurrency(item.amount, trip.currency)}`);
            } else if (installmentDate <= today) {
              row.push(`OVERDUE - ${formatCurrency(item.amount, trip.currency)}`);
            } else {
              row.push(`PENDING - ${formatCurrency(item.amount, trip.currency)}`);
            }
          });
        }

        row.push(
          payment.status,
          payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : "Not paid"
        );

        csvLines.push(row.map(val => `"${val}"`).join(","));
      });

      const csvContent = csvLines.join("\n");

      // Create and download file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${trip.name.replace(/\s+/g, "_")}_payments_${new Date().toISOString().split("T")[0]}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);

      toast({ title: "Payment details downloaded successfully!" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download payment details",
        variant: "destructive",
      });
    } finally {
      setDownloadingTripId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in w-full max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <MapPin className="h-8 w-8 text-teal-500 animate-bounce-slow" />
            <span className="text-gradient">Trips</span>
          </h1>
          <p className="text-muted-foreground">
            Manage school trips and excursions
          </p>
        </div>
        <Button onClick={() => openModal()} className="btn-gradient">
          <Plus className="mr-2 h-4 w-4" />
          Add Trip
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 stagger-children w-full">
        <Card className="hover-lift border-l-4 border-l-teal-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trips</CardTitle>
            <div className="h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center">
              <MapPin className="h-4 w-4 text-teal-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-teal-600">{data?.total || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Scheduled adventures</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-sky-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-sky-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-sky-600">{upcomingCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Coming soon</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ongoing</CardTitle>
            <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
              <Plane className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">{ongoingCount}</div>
            <p className="text-xs text-muted-foreground mt-1">In progress</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expected Revenue</CardTitle>
            <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">From all trips</p>
          </CardContent>
        </Card>
      </div>

      {/* Content */}
      <Card className="animate-slide-up hover-glow overflow-hidden w-full max-w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>🗺️</span> All Trips
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {data?.total || 0} trips scheduled
          </p>
        </CardHeader>
        <CardContent className="p-0">
          {/* Search */}
          <div className="mb-4 px-6 pt-2">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search trips..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto overflow-y-auto max-h-[50vh] border-t">
            <Table>
              <TableHeader className="bg-gradient-to-r from-teal-50 to-sky-50 sticky top-0 z-10">
                <TableRow>
                  <TableHead className="whitespace-nowrap">Trip Name</TableHead>
                  <TableHead className="whitespace-nowrap">Booking ID</TableHead>
                  <TableHead className="whitespace-nowrap">Destination</TableHead>
                  <TableHead className="whitespace-nowrap">Dates</TableHead>
                  <TableHead className="whitespace-nowrap">Cost</TableHead>
                  <TableHead className="whitespace-nowrap">Students</TableHead>
                  <TableHead className="whitespace-nowrap">Total Cost</TableHead>
                  <TableHead className="whitespace-nowrap">Collected</TableHead>
                  <TableHead className="whitespace-nowrap">Pending</TableHead>
                  <TableHead className="whitespace-nowrap">Status</TableHead>
                  <TableHead className="whitespace-nowrap text-right sticky right-0 bg-gradient-to-r from-teal-50 to-sky-50">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell className="sticky right-0 bg-white"><Skeleton className="h-4 w-20" /></TableCell>
                    </TableRow>
                  ))
                ) : data?.data && data.data.length > 0 ? (
                  data.data.map((trip, index) => (
                    <TableRow
                      key={trip.id}
                      className="hover:bg-teal-50/50 transition-colors"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-sky-500 text-white">
                            <Plane className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-semibold">{trip.name}</p>
                            {trip.description && (
                              <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                                {trip.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                          {trip.bookingId || "N/A"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <MapPin className="h-4 w-4 text-teal-500 flex-shrink-0" />
                          <span className="truncate max-w-[150px]">{trip.destination}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm whitespace-nowrap">
                          <Calendar className="h-4 w-4 text-sky-500 flex-shrink-0" />
                          <span>{formatDateRange(trip.departureDate, trip.returnDate)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <span className="text-lg font-bold text-teal-600">
                            {formatCurrency(trip.costPerStudent, trip.currency)}
                          </span>
                          {trip.emiEnabled && (
                            <div className="flex items-center gap-1 mt-1">
                              <CreditCard className="h-3 w-3 text-purple-500" />
                              <span className="text-xs text-purple-600">
                                {trip.emiType === "CUSTOM_DATEWISE" && trip.emiSchedule
                                  ? `${trip.emiSchedule.length} installments`
                                  : trip.emiMonths
                                  ? `${trip.emiMonths} months`
                                  : "EMI enabled"}
                              </span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-indigo-600">
                          {trip.paymentsCount || 0}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-gray-700">
                          {formatCurrency(trip.totalCost || 0, trip.currency)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-emerald-600">
                          {formatCurrency(trip.collectedAmount || 0, trip.currency)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-amber-600">
                          {formatCurrency(trip.pendingAmount || 0, trip.currency)}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(trip.status)}</TableCell>
                      <TableCell className="text-right sticky right-0 bg-white">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openModal(trip)}
                            className="hover:bg-teal-100"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4 text-teal-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => downloadExcel(trip)}
                            className="hover:bg-sky-100"
                            title="Download Payment Details"
                            disabled={downloadingTripId === trip.id}
                          >
                            {downloadingTripId === trip.id ? (
                              <Loader2 className="h-4 w-4 text-sky-600 animate-spin" />
                            ) : (
                              <Download className="h-4 w-4 text-sky-600" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(trip.id)}
                            className="hover:bg-rose-100"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-12">
                      <Plane className="h-12 w-12 text-teal-200 mx-auto mb-3" />
                      <p className="text-muted-foreground">No trips found</p>
                      <p className="text-xs text-muted-foreground mt-1">Plan your first adventure!</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className="p-4"></div>
        </CardContent>
      </Card>

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-teal-500" />
              {editingTrip ? "Edit Trip" : "Add New Trip"}
            </DialogTitle>
            <DialogDescription>
              {editingTrip
                ? "Update the trip details below."
                : "Enter the trip details below to schedule a new school trip."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="space-y-2">
                <Label htmlFor="bookingId">Booking ID</Label>
                <Input
                  id="bookingId"
                  placeholder="e.g., BK-2024-001"
                  value={formData.bookingId || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, bookingId: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Trip Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Science Museum Visit"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <Input
                  id="destination"
                  placeholder="e.g., National Science Museum"
                  value={formData.destination}
                  onChange={(e) =>
                    setFormData({ ...formData, destination: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Enter trip description..."
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="departureDate">Departure Date</Label>
                  <Input
                    id="departureDate"
                    type="date"
                    value={formData.departureDate}
                    onChange={(e) =>
                      setFormData({ ...formData, departureDate: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="returnDate">Return Date</Label>
                  <Input
                    id="returnDate"
                    type="date"
                    value={formData.returnDate}
                    onChange={(e) =>
                      setFormData({ ...formData, returnDate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cost">Cost</Label>
                  <Input
                    id="cost"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.costPerStudent || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        costPerStudent: parseFloat(e.target.value) || 0,
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Input
                    id="currency"
                    value={formData.currency}
                    onChange={(e) =>
                      setFormData({ ...formData, currency: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {/* EMI/Installment Section */}
              <div className="space-y-4 p-4 border rounded-lg bg-purple-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-purple-500" />
                    <Label htmlFor="emiEnabled" className="font-medium">
                      Enable Installments (EMI)
                    </Label>
                  </div>
                  <Switch
                    id="emiEnabled"
                    checked={formData.emiEnabled || false}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        emiEnabled: checked,
                        emiMonths: checked ? formData.emiMonths : null,
                        emiType: checked ? formData.emiType : "MONTHLY",
                        emiSchedule: checked ? formData.emiSchedule : null,
                      })
                    }
                  />
                </div>

                {formData.emiEnabled && (
                  <div className="space-y-4">
                    {/* EMI Type Selection */}
                    <div className="space-y-2">
                      <Label>Payment Schedule Type</Label>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant={formData.emiType === "MONTHLY" ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            setFormData({ ...formData, emiType: "MONTHLY", emiSchedule: null });
                          }}
                          className={formData.emiType === "MONTHLY" ? "bg-purple-600 hover:bg-purple-700" : ""}
                        >
                          <Calendar className="h-4 w-4 mr-1" />
                          Monthly
                        </Button>
                        <Button
                          type="button"
                          variant={formData.emiType === "CUSTOM_DATEWISE" ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            setFormData({ ...formData, emiType: "CUSTOM_DATEWISE", emiMonths: null });
                            setCustomEmiMonths("");
                          }}
                          className={formData.emiType === "CUSTOM_DATEWISE" ? "bg-purple-600 hover:bg-purple-700" : ""}
                        >
                          <CalendarDays className="h-4 w-4 mr-1" />
                          Custom - Date wise
                        </Button>
                      </div>
                    </div>

                    {/* Monthly EMI Options */}
                    {formData.emiType === "MONTHLY" && (
                      <div className="space-y-3">
                        <Label>Number of Months</Label>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant={formData.emiMonths === 3 ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              setFormData({ ...formData, emiMonths: 3 });
                              setCustomEmiMonths("");
                            }}
                            className={formData.emiMonths === 3 ? "bg-purple-600 hover:bg-purple-700" : ""}
                          >
                            3 Months
                          </Button>
                          <Button
                            type="button"
                            variant={formData.emiMonths === 4 ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              setFormData({ ...formData, emiMonths: 4 });
                              setCustomEmiMonths("");
                            }}
                            className={formData.emiMonths === 4 ? "bg-purple-600 hover:bg-purple-700" : ""}
                          >
                            4 Months
                          </Button>
                          <Button
                            type="button"
                            variant={formData.emiMonths !== 3 && formData.emiMonths !== 4 && formData.emiMonths ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              if (customEmiMonths) {
                                setFormData({ ...formData, emiMonths: parseInt(customEmiMonths) || null });
                              } else {
                                setFormData({ ...formData, emiMonths: null });
                              }
                            }}
                            className={formData.emiMonths !== 3 && formData.emiMonths !== 4 && formData.emiMonths ? "bg-purple-600 hover:bg-purple-700" : ""}
                          >
                            Custom
                          </Button>
                        </div>

                        {(formData.emiMonths !== 3 && formData.emiMonths !== 4) || customEmiMonths ? (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min="1"
                              max="24"
                              placeholder="Enter months (1-24)"
                              value={customEmiMonths}
                              onChange={(e) => {
                                setCustomEmiMonths(e.target.value);
                                const months = parseInt(e.target.value);
                                if (months >= 1 && months <= 24) {
                                  setFormData({ ...formData, emiMonths: months });
                                }
                              }}
                              className="w-40"
                            />
                            <span className="text-sm text-muted-foreground">months</span>
                          </div>
                        ) : null}

                        {formData.emiMonths && formData.costPerStudent > 0 && (
                          <div className="text-sm text-purple-700 bg-purple-100 p-2 rounded">
                            Monthly payment: {formatCurrency(formData.costPerStudent / formData.emiMonths, formData.currency || "USD")} x {formData.emiMonths} months
                          </div>
                        )}
                      </div>
                    )}

                    {/* Custom Date-wise EMI Options */}
                    {formData.emiType === "CUSTOM_DATEWISE" && (
                      <div className="space-y-4">
                        {/* Mode Selection */}
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant={dateWiseMode === "manual" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setDateWiseMode("manual")}
                            className={dateWiseMode === "manual" ? "bg-indigo-600 hover:bg-indigo-700" : ""}
                          >
                            Manual Entry
                          </Button>
                          <Button
                            type="button"
                            variant={dateWiseMode === "auto" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setDateWiseMode("auto")}
                            className={dateWiseMode === "auto" ? "bg-indigo-600 hover:bg-indigo-700" : ""}
                          >
                            Auto Generate
                          </Button>
                        </div>

                        {/* Manual Entry Mode */}
                        {dateWiseMode === "manual" && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Label>Payment Schedule</Label>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const newSchedule = [...manualSchedule, { date: "", amount: 0 }];
                                  setManualSchedule(newSchedule);
                                  setFormData({ ...formData, emiSchedule: newSchedule });
                                }}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Installment
                              </Button>
                            </div>

                            {manualSchedule.length === 0 && (
                              <p className="text-sm text-muted-foreground text-center py-4">
                                No installments added yet. Click "Add Installment" to create a payment schedule.
                              </p>
                            )}

                            {manualSchedule.map((item, index) => (
                              <div key={index} className="flex gap-2 items-center bg-white p-2 rounded border">
                                <span className="text-sm font-medium text-gray-500 w-6">{index + 1}.</span>
                                <Input
                                  type="date"
                                  value={item.date}
                                  onChange={(e) => {
                                    const newSchedule = [...manualSchedule];
                                    newSchedule[index].date = e.target.value;
                                    setManualSchedule(newSchedule);
                                    setFormData({ ...formData, emiSchedule: newSchedule });
                                  }}
                                  className="flex-1"
                                />
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="Amount"
                                  value={item.amount || ""}
                                  onChange={(e) => {
                                    const newSchedule = [...manualSchedule];
                                    newSchedule[index].amount = parseFloat(e.target.value) || 0;
                                    setManualSchedule(newSchedule);
                                    setFormData({ ...formData, emiSchedule: newSchedule });
                                  }}
                                  className="w-28"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    const newSchedule = manualSchedule.filter((_, i) => i !== index);
                                    setManualSchedule(newSchedule);
                                    setFormData({ ...formData, emiSchedule: newSchedule.length > 0 ? newSchedule : null });
                                  }}
                                  className="hover:bg-rose-100"
                                >
                                  <Trash className="h-4 w-4 text-rose-500" />
                                </Button>
                              </div>
                            ))}

                            {manualSchedule.length > 0 && (
                              <div className="text-sm bg-purple-100 p-2 rounded space-y-1">
                                <div className="flex justify-between text-purple-700">
                                  <span>Total scheduled:</span>
                                  <span className="font-medium">
                                    {formatCurrency(manualSchedule.reduce((sum, item) => sum + (item.amount || 0), 0), formData.currency || "USD")}
                                  </span>
                                </div>
                                {formData.costPerStudent > 0 && (
                                  <div className="flex justify-between text-purple-700">
                                    <span>Remaining:</span>
                                    <span className={`font-medium ${formData.costPerStudent - manualSchedule.reduce((sum, item) => sum + (item.amount || 0), 0) !== 0 ? "text-amber-600" : "text-emerald-600"}`}>
                                      {formatCurrency(formData.costPerStudent - manualSchedule.reduce((sum, item) => sum + (item.amount || 0), 0), formData.currency || "USD")}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Auto Generate Mode */}
                        {dateWiseMode === "auto" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                              <div className="space-y-1">
                                <Label className="text-xs">Installments</Label>
                                <Input
                                  type="number"
                                  min="2"
                                  max="12"
                                  value={autoInstallments}
                                  onChange={(e) => setAutoInstallments(parseInt(e.target.value) || 3)}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Interval (days)</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  max="90"
                                  value={autoIntervalDays}
                                  onChange={(e) => setAutoIntervalDays(parseInt(e.target.value) || 7)}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Start Date</Label>
                                <Input
                                  type="date"
                                  value={autoStartDate}
                                  onChange={(e) => setAutoStartDate(e.target.value)}
                                />
                              </div>
                            </div>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="w-full"
                              disabled={!autoStartDate || formData.costPerStudent <= 0}
                              onClick={() => {
                                const amountPerInstallment = formData.costPerStudent / autoInstallments;
                                const schedule: EmiScheduleItem[] = [];
                                const startDate = new Date(autoStartDate);

                                for (let i = 0; i < autoInstallments; i++) {
                                  const date = new Date(startDate);
                                  date.setDate(date.getDate() + (i * autoIntervalDays));
                                  schedule.push({
                                    date: date.toISOString().split("T")[0],
                                    amount: Math.round(amountPerInstallment * 100) / 100,
                                  });
                                }

                                // Adjust last payment to account for rounding
                                const totalScheduled = schedule.reduce((sum, item) => sum + item.amount, 0);
                                if (schedule.length > 0 && totalScheduled !== formData.costPerStudent) {
                                  schedule[schedule.length - 1].amount += formData.costPerStudent - totalScheduled;
                                  schedule[schedule.length - 1].amount = Math.round(schedule[schedule.length - 1].amount * 100) / 100;
                                }

                                setManualSchedule(schedule);
                                setFormData({ ...formData, emiSchedule: schedule });
                                setDateWiseMode("manual"); // Switch to manual to show/edit the generated schedule
                              }}
                            >
                              Generate Schedule
                            </Button>

                            {formData.costPerStudent > 0 && autoInstallments > 0 && (
                              <div className="text-sm text-purple-700 bg-purple-100 p-2 rounded">
                                {formatCurrency(formData.costPerStudent / autoInstallments, formData.currency || "USD")} x {autoInstallments} installments, every {autoIntervalDays} days
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="submit"
                disabled={createTrip.isPending || updateTrip.isPending}
                className="bg-gradient-to-r from-teal-500 to-sky-500 text-white"
              >
                {editingTrip ? "Save Changes" : "Create Trip"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
