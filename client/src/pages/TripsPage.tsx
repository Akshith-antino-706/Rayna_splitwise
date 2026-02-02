import { useState } from "react";
import {
  useTripsList,
  useCreateTrip,
  useUpdateTrip,
  useDeleteTrip,
} from "@/hooks/use-trips";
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
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { TripDTO, CreateTripRequest, TripStatus } from "@/types/trippay";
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
  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
  };
  return `${startDate.toLocaleDateString("en-US", options)} - ${endDate.toLocaleDateString("en-US", options)}`;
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
    name: "",
    destination: "",
    description: "",
    departureDate: "",
    returnDate: "",
    costPerStudent: 0,
    currency: "USD",
  });

  const { toast } = useToast();
  const { data, isLoading } = useTripsList({ page, limit: 10, search });
  const createTrip = useCreateTrip();
  const updateTrip = useUpdateTrip();
  const deleteTrip = useDeleteTrip();

  const openModal = (trip?: TripDTO) => {
    if (trip) {
      setEditingTrip(trip);
      setFormData({
        name: trip.name,
        destination: trip.destination,
        description: trip.description || "",
        departureDate: trip.departureDate.split("T")[0],
        returnDate: trip.returnDate.split("T")[0],
        costPerStudent: trip.costPerStudent,
        currency: trip.currency,
      });
    } else {
      setEditingTrip(null);
      setFormData({
        name: "",
        destination: "",
        description: "",
        departureDate: "",
        returnDate: "",
        costPerStudent: 0,
        currency: "USD",
      });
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
      if (editingTrip) {
        await updateTrip.mutateAsync({ id: editingTrip.id, data: formData });
        toast({ title: "✈️ Trip updated successfully!" });
      } else {
        await createTrip.mutateAsync(formData);
        toast({ title: "✈️ Trip created successfully!" });
      }
      closeModal();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save trip",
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

  return (
    <div className="space-y-6 animate-fade-in">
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
      <div className="grid gap-4 md:grid-cols-4 stagger-children">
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
      <Card className="animate-slide-up hover-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>🗺️</span> All Trips
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {data?.total || 0} trips scheduled
          </p>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-4">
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
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader className="bg-gradient-to-r from-teal-50 to-sky-50">
                <TableRow>
                  <TableHead>Trip Name</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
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
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-teal-500" />
                          <span>{trip.destination}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-sky-500" />
                          {formatDateRange(trip.departureDate, trip.returnDate)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-lg font-bold text-teal-600">
                          {formatCurrency(trip.costPerStudent, trip.currency)}
                        </span>
                        <span className="text-xs text-muted-foreground ml-1">/ student</span>
                      </TableCell>
                      <TableCell>{getStatusBadge(trip.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openModal(trip)}
                            className="hover:bg-teal-100"
                          >
                            <Pencil className="h-4 w-4 text-teal-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(trip.id)}
                            className="hover:bg-rose-100"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <Plane className="h-12 w-12 text-teal-200 mx-auto mb-3" />
                      <p className="text-muted-foreground">No trips found</p>
                      <p className="text-xs text-muted-foreground mt-1">Plan your first adventure!</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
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
            <div className="space-y-4 py-4">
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
                  <Label htmlFor="cost">Cost per Student</Label>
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
