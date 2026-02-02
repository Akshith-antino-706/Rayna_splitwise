import { useState, useRef } from "react";
import {
  useStudentsList,
  useCreateStudent,
  useUpdateStudent,
  useDeleteStudent,
  useBulkCreateStudents,
} from "@/hooks/use-students";
import { useSchoolsSimple } from "@/hooks/use-schools";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  Mail,
  Upload,
  GraduationCap,
  Download,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { StudentDTO, CreateStudentRequest } from "@/types/trippay";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ParsedStudent {
  name: string;
  email: string;
  schoolName: string;
  schoolId?: string;
  isValid: boolean;
  error?: string;
}

export default function StudentsPage() {
  const [search, setSearch] = useState("");
  const [schoolFilter, setSchoolFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentDTO | null>(null);
  const [formData, setFormData] = useState<CreateStudentRequest>({
    name: "",
    email: "",
    schoolId: "",
  });

  // Bulk upload state
  const [parsedStudents, setParsedStudents] = useState<ParsedStudent[]>([]);
  const [uploadStep, setUploadStep] = useState<"upload" | "preview" | "complete">("upload");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();
  const { data, isLoading } = useStudentsList({
    page,
    limit: 10,
    search,
    schoolId: schoolFilter || undefined,
  });
  const { data: schools } = useSchoolsSimple();
  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent();
  const deleteStudent = useDeleteStudent();
  const bulkCreateStudents = useBulkCreateStudents();

  const openModal = (student?: StudentDTO) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        name: student.name,
        email: student.email,
        schoolId: student.schoolId,
      });
    } else {
      setEditingStudent(null);
      setFormData({
        name: "",
        email: "",
        schoolId: "",
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        await updateStudent.mutateAsync({
          id: editingStudent.id,
          data: formData,
        });
        toast({ title: "🎓 Student updated successfully!" });
      } else {
        await createStudent.mutateAsync(formData);
        toast({ title: "🎓 Student created successfully!" });
      }
      closeModal();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save student",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this student?")) {
      try {
        await deleteStudent.mutateAsync(id);
        toast({ title: "Student deleted successfully" });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete student",
          variant: "destructive",
        });
      }
    }
  };

  const getSchoolCount = () => {
    if (!data?.data) return 0;
    const schoolIds = new Set(data.data.map((s) => s.schoolId));
    return schoolIds.size;
  };

  // Download CSV template
  const downloadTemplate = () => {
    const schoolNames = schools?.map((s) => s.name).join(" / ") || "School Name";
    const csvContent = `name,email,school\nJohn Doe,john.doe@example.com,${schools?.[0]?.name || "Example University"}\nJane Smith,jane.smith@example.com,${schools?.[0]?.name || "Example University"}`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "student_import_template.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Validate email format
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Parse CSV file
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split("\n").filter((line) => line.trim());

        if (lines.length < 2) {
          setUploadError("CSV file must have a header row and at least one data row");
          return;
        }

        const header = lines[0].toLowerCase();
        if (!header.includes("name") || !header.includes("email") || !header.includes("school")) {
          setUploadError("CSV must have 'name', 'email', and 'school' columns");
          return;
        }

        const parsed: ParsedStudent[] = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
          if (values.length >= 3) {
            const name = values[0];
            const email = values[1];
            const schoolName = values[2];

            // Find matching school (case-insensitive)
            const matchedSchool = schools?.find(
              (s) => s.name.toLowerCase() === schoolName.toLowerCase()
            );

            let error: string | undefined;
            let isValid = true;

            if (name.length === 0) {
              isValid = false;
              error = "Name is required";
            } else if (!isValidEmail(email)) {
              isValid = false;
              error = "Invalid email format";
            } else if (!schoolName) {
              isValid = false;
              error = "School name is required";
            } else if (!matchedSchool) {
              isValid = false;
              error = `School "${schoolName}" not found`;
            }

            parsed.push({
              name,
              email,
              schoolName,
              schoolId: matchedSchool?.id,
              isValid,
              error,
            });
          }
        }

        if (parsed.length === 0) {
          setUploadError("No valid data rows found in CSV");
          return;
        }

        setParsedStudents(parsed);
        setUploadStep("preview");
      } catch (error) {
        setUploadError("Failed to parse CSV file");
      }
    };
    reader.readAsText(file);
  };

  // Reset bulk upload state
  const resetBulkUpload = () => {
    setParsedStudents([]);
    setUploadStep("upload");
    setUploadError(null);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle bulk submit
  const handleBulkSubmit = async () => {
    const validStudents = parsedStudents.filter((s) => s.isValid && s.schoolId);
    if (validStudents.length === 0) {
      toast({
        title: "Error",
        description: "No valid students to import",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      // Group students by school
      const studentsBySchool = validStudents.reduce((acc, student) => {
        const schoolId = student.schoolId!;
        if (!acc[schoolId]) {
          acc[schoolId] = [];
        }
        acc[schoolId].push({ name: student.name, email: student.email });
        return acc;
      }, {} as Record<string, { name: string; email: string }[]>);

      // Submit for each school
      for (const [schoolId, students] of Object.entries(studentsBySchool)) {
        await bulkCreateStudents.mutateAsync({
          schoolId,
          students,
        });
      }

      toast({
        title: "✅ Import Successful",
        description: `${validStudents.length} students imported successfully!`,
      });
      setUploadStep("complete");
      setTimeout(() => {
        setIsBulkModalOpen(false);
        resetBulkUpload();
      }, 2000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to import students",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Close bulk modal
  const closeBulkModal = () => {
    setIsBulkModalOpen(false);
    resetBulkUpload();
  };

  // Calculate stats
  const totalStudents = data?.total || 0;
  const schoolCount = getSchoolCount();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Users className="h-8 w-8 text-sky-500 animate-bounce-slow" />
            <span className="text-gradient">Students</span>
          </h1>
          <p className="text-muted-foreground">
            Manage student emails organized by school
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsBulkModalOpen(true)} className="hover:bg-sky-50 hover:border-sky-300">
            <Upload className="mr-2 h-4 w-4" />
            Bulk Import
          </Button>
          <Button onClick={() => openModal()} className="btn-gradient">
            <Plus className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3 stagger-children">
        <Card className="hover-lift border-l-4 border-l-sky-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center">
              <Users className="h-4 w-4 text-sky-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-sky-600">{totalStudents}</div>
            <p className="text-xs text-muted-foreground mt-1">Registered students</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-violet-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Schools</CardTitle>
            <div className="h-8 w-8 rounded-full bg-violet-100 flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-violet-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-violet-600">{schools?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Available schools</p>
          </CardContent>
        </Card>
        <Card className="hover-lift border-l-4 border-l-teal-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. per School</CardTitle>
            <div className="h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center">
              <Mail className="h-4 w-4 text-teal-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-teal-600">
              {schools?.length ? Math.round(totalStudents / schools.length) : 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Students per school</p>
          </CardContent>
        </Card>
      </div>

      {/* Content */}
      <Card className="animate-slide-up hover-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>🎓</span> All Students
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {data?.total || 0} students registered across {getSchoolCount()}{" "}
            schools
          </p>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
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
              <TableHeader className="bg-gradient-to-r from-sky-50 to-violet-50">
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>School</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-48" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : data?.data && data.data.length > 0 ? (
                  data.data.map((student, index) => (
                    <TableRow
                      key={student.id}
                      className="hover:bg-sky-50/50 transition-colors"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-teal-500 text-white">
                            <Users className="h-5 w-5" />
                          </div>
                          <span className="font-semibold">{student.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-4 w-4 text-sky-500" />
                          {student.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="flex items-center gap-1 w-fit bg-violet-50 text-violet-700 border-violet-200">
                          <GraduationCap className="h-3 w-3" />
                          {student.school?.name || "Unknown School"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openModal(student)}
                            className="hover:bg-sky-100"
                          >
                            <Pencil className="h-4 w-4 text-sky-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(student.id)}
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
                    <TableCell colSpan={4} className="text-center py-12">
                      <Users className="h-12 w-12 text-sky-200 mx-auto mb-3" />
                      <p className="text-muted-foreground">No students found</p>
                      <p className="text-xs text-muted-foreground mt-1">Add your first student to get started</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Student Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-sky-500" />
              {editingStudent ? "Edit Student" : "Add New Student"}
            </DialogTitle>
            <DialogDescription>
              {editingStudent
                ? "Update the student details below."
                : "Enter the student details below to add them to a school."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Student Name</Label>
                <Input
                  id="name"
                  placeholder="Enter student name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="student@email.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school">School</Label>
                <Select
                  value={formData.schoolId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, schoolId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a school" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools?.map((school) => (
                      <SelectItem key={school.id} value={school.id}>
                        {school.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="submit"
                disabled={createStudent.isPending || updateStudent.isPending}
                className="bg-gradient-to-r from-sky-500 to-teal-500 text-white"
              >
                {editingStudent ? "Save Changes" : "Add Student"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Bulk Import Modal */}
      <Dialog open={isBulkModalOpen} onOpenChange={closeBulkModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-sky-500" />
              Bulk Import Students
            </DialogTitle>
            <DialogDescription>
              Import multiple students from a CSV file
            </DialogDescription>
          </DialogHeader>

          {uploadStep === "upload" && (
            <div className="space-y-6 py-4">
              {/* Template Download */}
              <div className="rounded-lg border border-dashed border-sky-300 bg-sky-50/50 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100">
                      <Download className="h-5 w-5 text-sky-600" />
                    </div>
                    <div>
                      <p className="font-medium">Download Template</p>
                      <p className="text-sm text-muted-foreground">
                        CSV with name, email, and school columns
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" onClick={downloadTemplate}>
                    <Download className="mr-2 h-4 w-4" />
                    Download CSV
                  </Button>
                </div>
                {schools && schools.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-sky-200">
                    <p className="text-xs text-muted-foreground mb-2">
                      <strong>Available Schools:</strong> (use exact names)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {schools.map((school) => (
                        <Badge key={school.id} variant="outline" className="bg-white">
                          <GraduationCap className="h-3 w-3 mr-1" />
                          {school.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* File Upload */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Upload CSV File</Label>
                  <div
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/10 p-8 cursor-pointer hover:border-sky-400 hover:bg-sky-50/30 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                    <p className="text-sm font-medium">Click to upload CSV file</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      CSV with name and email columns
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                </div>

                {uploadError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{uploadError}</AlertDescription>
                  </Alert>
                )}
              </div>
            </div>
          )}

          {uploadStep === "preview" && (
            <div className="space-y-4 py-4">
              {/* Summary */}
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  {parsedStudents.filter((s) => s.isValid).length} Valid
                </Badge>
                {parsedStudents.some((s) => !s.isValid) && (
                  <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {parsedStudents.filter((s) => !s.isValid).length} Invalid
                  </Badge>
                )}
              </div>

              {/* Preview Table */}
              <div className="rounded-md border max-h-64 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">Status</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>School</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedStudents.map((student, index) => (
                      <TableRow
                        key={index}
                        className={student.isValid ? "" : "bg-rose-50/50"}
                      >
                        <TableCell>
                          {student.isValid ? (
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-rose-500" />
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={student.schoolId ? "bg-sky-50 text-sky-700" : "bg-rose-50 text-rose-700"}
                          >
                            <GraduationCap className="h-3 w-3 mr-1" />
                            {student.schoolName || "Not specified"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-rose-600 text-sm">
                          {student.error}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Schools Summary */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <GraduationCap className="h-4 w-4" />
                <span>
                  Schools found:{" "}
                  <strong className="text-foreground">
                    {[...new Set(parsedStudents.filter(s => s.schoolId).map(s => s.schoolName))].join(", ") || "None"}
                  </strong>
                </span>
              </div>
            </div>
          )}

          {uploadStep === "complete" && (
            <div className="py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-emerald-700">Import Successful!</h3>
              <p className="text-sm text-muted-foreground mt-2">
                {parsedStudents.filter((s) => s.isValid).length} students have been imported
              </p>
            </div>
          )}

          <DialogFooter>
            {uploadStep === "upload" && (
              <Button variant="outline" onClick={closeBulkModal}>
                Cancel
              </Button>
            )}
            {uploadStep === "preview" && (
              <>
                <Button variant="outline" onClick={resetBulkUpload}>
                  <X className="mr-2 h-4 w-4" />
                  Start Over
                </Button>
                <Button
                  onClick={handleBulkSubmit}
                  disabled={isUploading || !parsedStudents.some((s) => s.isValid)}
                  className="bg-gradient-to-r from-sky-500 to-teal-500 text-white"
                >
                  {isUploading ? (
                    <>Importing...</>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Import {parsedStudents.filter((s) => s.isValid).length} Students
                    </>
                  )}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
