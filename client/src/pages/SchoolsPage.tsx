import { useState } from "react";
import {
  useSchoolsList,
  useCreateSchool,
  useUpdateSchool,
  useDeleteSchool,
} from "@/hooks/use-schools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  GraduationCap,
  MapPin,
  Mail,
  Phone,
  Users,
  Building,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { SchoolDTO, CreateSchoolRequest } from "@/types/trippay";
import { Skeleton } from "@/components/ui/skeleton";

export default function SchoolsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<SchoolDTO | null>(null);
  const [formData, setFormData] = useState<CreateSchoolRequest>({
    name: "",
    address: "",
    contactEmail: "",
    contactPhone: "",
  });

  const { toast } = useToast();
  const { data, isLoading } = useSchoolsList({ page, limit: 10, search });
  const createSchool = useCreateSchool();
  const updateSchool = useUpdateSchool();
  const deleteSchool = useDeleteSchool();

  const openModal = (school?: SchoolDTO) => {
    if (school) {
      setEditingSchool(school);
      setFormData({
        name: school.name,
        address: school.address,
        contactEmail: school.contactEmail,
        contactPhone: school.contactPhone,
      });
    } else {
      setEditingSchool(null);
      setFormData({
        name: "",
        address: "",
        contactEmail: "",
        contactPhone: "",
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSchool(null);
    setFormData({
      name: "",
      address: "",
      contactEmail: "",
      contactPhone: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSchool) {
        await updateSchool.mutateAsync({ id: editingSchool.id, data: formData });
        toast({ title: "🎓 School updated successfully!" });
      } else {
        await createSchool.mutateAsync(formData);
        toast({ title: "🎓 School created successfully!" });
      }
      closeModal();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save school",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this school?")) {
      try {
        await deleteSchool.mutateAsync(id);
        toast({ title: "School deleted successfully" });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete school",
          variant: "destructive",
        });
      }
    }
  };

  // Calculate total students across all schools
  const totalStudents = data?.data?.reduce((acc, school) => acc + (school.studentsCount || 0), 0) || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <GraduationCap className="h-8 w-8 text-violet-500 animate-bounce-slow" />
            <span className="text-gradient">Schools</span>
          </h1>
          <p className="text-muted-foreground">
            Manage schools and their contact information
          </p>
        </div>
        <Button onClick={() => openModal()} className="btn-gradient">
          <Plus className="mr-2 h-4 w-4" />
          Add School
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3 stagger-children">
        <Card className="hover-lift border-l-4 border-l-violet-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Schools</CardTitle>
            <div className="h-8 w-8 rounded-full bg-violet-100 flex items-center justify-center">
              <Building className="h-4 w-4 text-violet-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-violet-600">{data?.total || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Registered institutions</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-sky-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center">
              <Users className="h-4 w-4 text-sky-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-sky-600">{totalStudents}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all schools</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-teal-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Students</CardTitle>
            <div className="h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-teal-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-teal-600">
              {data?.total ? Math.round(totalStudents / data.total) : 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Per school</p>
          </CardContent>
        </Card>
      </div>

      {/* Content */}
      <Card className="animate-slide-up hover-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>🏫</span> All Schools
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {data?.total || 0} schools registered in the system
          </p>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search schools..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Table */}
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader className="bg-gradient-to-r from-violet-50 to-sky-50">
                <TableRow>
                  <TableHead>School Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    </TableRow>
                  ))
                ) : data?.data && data.data.length > 0 ? (
                  data.data.map((school, index) => (
                    <TableRow
                      key={school.id}
                      className="hover:bg-violet-50/50 transition-colors"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-500 text-white">
                            <GraduationCap className="h-5 w-5" />
                          </div>
                          <span className="font-semibold">{school.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4 text-teal-500" />
                          {school.address}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-3 w-3 text-sky-500" />
                            <span className="text-muted-foreground">{school.contactEmail}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-3 w-3 text-emerald-500" />
                            <span className="text-muted-foreground">{school.contactPhone}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200">
                          <Users className="h-3 w-3 mr-1" />
                          {school.studentsCount || 0} students
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openModal(school)}
                            className="hover:bg-violet-100"
                          >
                            <Pencil className="h-4 w-4 text-violet-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(school.id)}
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
                    <TableCell colSpan={5} className="text-center py-12">
                      <GraduationCap className="h-12 w-12 text-violet-200 mx-auto mb-3" />
                      <p className="text-muted-foreground">No schools found</p>
                      <p className="text-xs text-muted-foreground mt-1">Add your first school to get started</p>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-violet-500" />
              {editingSchool ? "Edit School" : "Add New School"}
            </DialogTitle>
            <DialogDescription>
              {editingSchool
                ? "Update the school details below."
                : "Enter the school details below to add a new school to the system."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">School Name</Label>
                <Input
                  id="name"
                  placeholder="Enter school name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="Enter address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Contact Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="contact@school.edu"
                  value={formData.contactEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, contactEmail: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Contact Phone</Label>
                <Input
                  id="phone"
                  placeholder="+1 (555) 000-0000"
                  value={formData.contactPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, contactPhone: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="submit"
                disabled={createSchool.isPending || updateSchool.isPending}
                className="bg-gradient-to-r from-violet-500 to-purple-500 text-white"
              >
                {editingSchool ? "Save Changes" : "Create School"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
