import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { motion } from "framer-motion";
import { ArrowLeft, Download, FileText, Loader2, Users } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Admin() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: studios, isLoading: studiosLoading } = trpc.studio.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin"
  });

  const { data: ndas, isLoading: ndasLoading } = trpc.nda.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin"
  });

  // Create a map of studios that have signed NDAs
  const studioNdaMap = new Map();
  if (ndas) {
    ndas.forEach(nda => {
      const key = `${nda.companyName.toLowerCase()}-${nda.email.toLowerCase()}`;
      studioNdaMap.set(key, nda);
    });
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Require authentication
  if (!isAuthenticated) {
    setLocation("/admin/login");
    return null;
  }

  // Require admin role
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-primary/5 to-background p-6">
        <Card className="max-w-md border-2">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Access Denied</CardTitle>
            <CardDescription>
              You don't have permission to access the admin dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button size="lg" className="w-full" asChild>
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
            <Link href="/">
              <Button variant="outline" size="lg" className="w-full">
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Require admin role
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-primary/5 to-background p-6">
        <Card className="max-w-md border-2">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Access Denied</CardTitle>
            <CardDescription>
              You don't have permission to access the admin dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button variant="outline" size="lg" className="w-full">
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const exportToCSV = (data: any[], filename: string, headers: string[]) => {
    const csvContent = [
      headers.join(","),
      ...data.map(row => headers.map(h => {
        const key = h.toLowerCase().replace(/ /g, "");
        const value = row[key] || "";
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success(`Exported ${filename}`);
  };

  const exportStudios = () => {
    if (!studios) return;
    exportToCSV(
      studios.map(s => ({
        companyname: s.companyName,
        contactperson: s.contactPerson,
        email: s.email,
        studiosize: s.studioSize,
        contentfocus: s.contentFocus,
        createdat: new Date(s.createdAt).toLocaleString()
      })),
      "a7astream-studios.csv",
      ["Company Name", "Contact Person", "Email", "Studio Size", "Content Focus", "Created At"]
    );
  };

  const exportNDAs = () => {
    if (!ndas) return;
    exportToCSV(
      ndas.map(n => ({
        companyname: n.companyName,
        signername: n.signerName,
        signertitle: n.signerTitle,
        email: n.email,
        signedat: new Date(n.signedAt).toLocaleString()
      })),
      "a7astream-ndas.csv",
      ["Company Name", "Signer Name", "Signer Title", "Email", "Signed At"]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-primary/5 to-background">
      {/* Header */}
      <div className="border-b border-border bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back to Home
              </Button>
            </Link>
            <div className="text-sm text-foreground/70">
              Signed in as <strong>{user.name || user.email}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-xl text-foreground/70">
              Manage beta registrations and NDA signings
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card className="border-2">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Registered Studios</CardTitle>
                <Users className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {studiosLoading ? "..." : studios?.length || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Studios interested in beta program
                </p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Signed NDAs</CardTitle>
                <FileText className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {ndasLoading ? "..." : ndas?.length || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Non-disclosure agreements signed
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Data Tables */}
          <Tabs defaultValue="studios" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="studios">Studios</TabsTrigger>
              <TabsTrigger value="ndas">NDAs</TabsTrigger>
            </TabsList>

            <TabsContent value="studios" className="space-y-4">
              <Card className="border-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Registered Studios</CardTitle>
                      <CardDescription>
                        Studios that have expressed interest in the beta program
                      </CardDescription>
                    </div>
                    <Button onClick={exportStudios} disabled={!studios || studios.length === 0}>
                      <Download className="mr-2 w-4 h-4" />
                      Export CSV
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {studiosLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : studios && studios.length > 0 ? (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Company</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Size</TableHead>
                            <TableHead>Content Focus</TableHead>
                            <TableHead>NDA Status</TableHead>
                            <TableHead>Date</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {studios.map((studio) => {
                            const key = `${studio.companyName.toLowerCase()}-${studio.email.toLowerCase()}`;
                            const hasNda = studioNdaMap.has(key);
                            return (
                              <TableRow key={studio.id}>
                                <TableCell className="font-medium">{studio.companyName}</TableCell>
                                <TableCell>{studio.contactPerson}</TableCell>
                                <TableCell>{studio.email}</TableCell>
                                <TableCell>{studio.studioSize}</TableCell>
                                <TableCell className="max-w-xs truncate">{studio.contentFocus}</TableCell>
                                <TableCell>
                                  {hasNda ? (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                      Signed
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                      Pending
                                    </span>
                                  )}
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {new Date(studio.createdAt).toLocaleDateString()}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No studios registered yet
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ndas" className="space-y-4">
              <Card className="border-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Signed NDAs</CardTitle>
                      <CardDescription>
                        Non-disclosure agreements that have been signed
                      </CardDescription>
                    </div>
                    <Button onClick={exportNDAs} disabled={!ndas || ndas.length === 0}>
                      <Download className="mr-2 w-4 h-4" />
                      Export CSV
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {ndasLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : ndas && ndas.length > 0 ? (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Company</TableHead>
                            <TableHead>Signer Name</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Signed Date</TableHead>
                            <TableHead>Signature</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {ndas.map((nda) => (
                            <TableRow key={nda.id}>
                              <TableCell className="font-medium">{nda.companyName}</TableCell>
                              <TableCell>{nda.signerName}</TableCell>
                              <TableCell>{nda.signerTitle}</TableCell>
                              <TableCell>{nda.email}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {new Date(nda.signedAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const win = window.open();
                                    if (win) {
                                      win.document.write(`<img src="${nda.signatureData}" alt="Signature" />`);
                                    }
                                  }}
                                >
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No NDAs signed yet
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
