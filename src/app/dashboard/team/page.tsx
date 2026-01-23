"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Loader2, Users, Plus, ShieldCheck, List, Pencil, Trash2, PlusCircle,
  Search, Filter, MoreVertical, Mail, Calendar, UserCheck, UserX,
  Eye, Edit, Upload, Trash2 as Trash, Monitor, Gavel, Settings, Activity, Clock, Globe
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { useDashboardData } from "@/app/dashboard/dashboard-context";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

const ROLES = [
  { label: "Editor", value: "Editor", icon: Edit, color: "bg-blue-100 text-blue-700" },
  { label: "Analyst", value: "Analyst", icon: Monitor, color: "bg-green-100 text-green-700" },
  { label: "Legal", value: "Legal", icon: Gavel, color: "bg-purple-100 text-purple-700" },
  { label: "Content Manager", value: "Content Manager", icon: Settings, color: "bg-orange-100 text-orange-700" },
];

const PERMISSIONS = [
  { label: "View", value: "view", icon: Eye, color: "bg-gray-100 text-gray-700" },
  { label: "Edit", value: "edit", icon: Edit, color: "bg-blue-100 text-blue-700" },
  { label: "Upload", value: "upload", icon: Upload, color: "bg-green-100 text-green-700" },
  { label: "Delete", value: "delete", icon: Trash, color: "bg-red-100 text-red-700" },
  { label: "Monitor", value: "monitor", icon: Monitor, color: "bg-yellow-100 text-yellow-700" },
  { label: "Legal Access", value: "legal-access", icon: Gavel, color: "bg-purple-100 text-purple-700" },
];

// RBAC utility hook
function useTeamPermissions(team: any, user: any) {
  if (!team || !user) return { role: null, permissions: [], can: () => false };
  const member = team.members?.find((m: any) => m.email === user.email);
  const role = member?.role || null;
  const permissions = member?.permissions || [];
  const can = (perm: string) => permissions.includes(perm);
  return { role, permissions, can };
}

export default function TeamManagementPage() {
  const { user, loading: userLoading } = useDashboardData();
  const token = typeof window !== "undefined" ? localStorage.getItem("creator_jwt") : null;
  const isPremium = user?.plan === "monthly" || user?.plan === "yearly";

  // State management
  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Member management
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", email: "", role: ROLES[0].value, permissions: [] as string[] });
  const [adding, setAdding] = useState(false);
  const [editMember, setEditMember] = useState<any>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", role: ROLES[0].value, permissions: [] as string[], status: "pending" });
  const [editing, setEditing] = useState(false);
  const [deleteMember, setDeleteMember] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  // Role management
  const [roles, setRoles] = useState<any[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [roleForm, setRoleForm] = useState({ role: "", permissions: [] as string[] });
  const [editingRole, setEditingRole] = useState<string | null>(null);
  const [roleSaving, setRoleSaving] = useState(false);
  const [deleteRole, setDeleteRole] = useState<string | null>(null);
  const [roleDeleting, setRoleDeleting] = useState(false);

  // Logs and filtering
  const [logs, setLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [logSearch, setLogSearch] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  // Helper functions
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleColor = (role: string) => {
    const roleObj = ROLES.find(r => r.value === role);
    return roleObj?.color || "bg-gray-100 text-gray-700";
  };

  const getPermissionIcon = (permission: string) => {
    const perm = PERMISSIONS.find(p => p.value === permission);
    return perm?.icon || Eye;
  };

  const getPermissionColor = (permission: string) => {
    const perm = PERMISSIONS.find(p => p.value === permission);
    return perm?.color || "bg-gray-100 text-gray-700";
  };

  // Filtered data
  const filteredMembers = team?.members?.filter((member: any) => {
    const matchesSearch = member.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      member.email.toLowerCase().includes(memberSearch.toLowerCase());
    const matchesStatus = statusFilter === "all" || member.status === statusFilter;
    const matchesRole = roleFilter === "all" || member.role === roleFilter;
    return matchesSearch && matchesStatus && matchesRole;
  }) || [];

  const filteredLogs = logs.filter(
    (log) =>
      log.action?.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.details?.toLowerCase().includes(logSearch.toLowerCase())
  );

  // Add member handler
  const handleAddMember = async () => {
    if (!user) return;
    setAdding(true);
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(addForm),
      });
      if (!res.ok) throw new Error("Failed to add member");
      const data = await res.json();
      setTeam(data.team);
      setShowAddDialog(false);
      setAddForm({ name: "", email: "", role: ROLES[0].value, permissions: [] });
      toast({ title: "Member invited!", description: "An invite has been sent to the new team member." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Could not add member", variant: "destructive" });
    } finally {
      setAdding(false);
    }
  };

  // Edit member handler
  const handleEditMember = async () => {
    if (!user) return;
    setEditing(true);
    try {
      const res = await fetch(`/api/team/members/${editMember._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) throw new Error("Failed to update member");
      const data = await res.json();
      setTeam(data.team);
      setEditMember(null);
      toast({ title: "Member updated!", description: "Team member details updated." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Could not update member", variant: "destructive" });
    } finally {
      setEditing(false);
    }
  };

  // Remove member handler
  const handleRemoveMember = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/team/members/${deleteMember._id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to remove member");
      const data = await res.json();
      setTeam(data.team);
      setDeleteMember(null);
      toast({ title: "Member removed!", description: "Team member has been removed." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Could not remove member", variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  // Add or edit role
  const handleSaveRole = async () => {
    if (!user) return;
    setRoleSaving(true);
    try {
      const method = editingRole ? "PUT" : "POST";
      const res = await fetch("/api/team/roles", {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ role: roleForm.role, permissions: roleForm.permissions }),
      });
      if (!res.ok) throw new Error("Failed to save role");
      const data = await res.json();
      setRoles(data.roles);
      setShowRoleDialog(false);
      setRoleForm({ role: "", permissions: [] });
      setEditingRole(null);
      toast({ title: editingRole ? "Role updated!" : "Role added!" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Could not save role", variant: "destructive" });
    } finally {
      setRoleSaving(false);
    }
  };

  // Delete role
  const handleDeleteRole = async () => {
    if (!user) return;
    setRoleDeleting(true);
    try {
      const res = await fetch("/api/team/roles", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ role: deleteRole }),
      });
      if (!res.ok) throw new Error("Failed to delete role");
      const data = await res.json();
      setRoles(data.roles);
      setDeleteRole(null);
      toast({ title: "Role deleted!" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Could not delete role", variant: "destructive" });
    } finally {
      setRoleDeleting(false);
    }
  };

  useEffect(() => {
    if (!user || !isPremium) {
      console.log('Team fetch skipped - user:', user ? { id: user.id, plan: user.plan } : null, 'isPremium:', isPremium);
      return;
    }
    const fetchTeam = async () => {
      setLoading(true);
      setError(null);
      try {
        console.log('Fetching team data with token:', token ? 'Present' : 'Missing');
        const res = await fetch("/api/team", {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });
        console.log('Team API response status:', res.status);
        if (!res.ok) {
          const errorData = await res.json();
          console.log('Team API error:', errorData);
          throw new Error(errorData.error || "Not authorized or not premium");
        }
        const data = await res.json();
        console.log('Team data received:', data);
        setTeam(data.team);
      } catch (err: any) {
        console.error('Team fetch error:', err);
        setError(err.message || "Failed to load team");
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, [user, isPremium, token]);

  // Fetch roles
  useEffect(() => {
    if (!user || !isPremium) return;
    const fetchRoles = async () => {
      setRolesLoading(true);
      try {
        console.log('Fetching roles data...');
        const res = await fetch("/api/team/roles", {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });
        console.log('Roles API response status:', res.status);
        if (!res.ok) {
          const errorData = await res.json();
          console.log('Roles API error:', errorData);
          throw new Error("Failed to fetch roles");
        }
        const data = await res.json();
        console.log('Roles data received:', data);
        setRoles(data.roles || []);
      } catch (error) {
        console.error('Roles fetch error:', error);
        setRoles([]);
      } finally {
        setRolesLoading(false);
      }
    };
    fetchRoles();
  }, [team, user, isPremium, token]);

  // Fetch logs
  useEffect(() => {
    if (!user || !isPremium) return;
    const fetchLogs = async () => {
      setLogsLoading(true);
      try {
        console.log('Fetching logs data...');
        const res = await fetch("/api/team/logs", {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });
        console.log('Logs API response status:', res.status);
        if (!res.ok) {
          const errorData = await res.json();
          console.log('Logs API error:', errorData);
          throw new Error("Failed to fetch logs");
        }
        const data = await res.json();
        console.log('Logs data received:', data);
        setLogs(data.logs || []);
      } catch (error) {
        console.error('Logs fetch error:', error);
        setLogs([]);
      } finally {
        setLogsLoading(false);
      }
    };
    fetchLogs();
  }, [team, user, isPremium, token]);

  // Debug logging
  console.log('Team Management Debug:', {
    userLoading,
    user: user ? { id: user.id, plan: user.plan, email: user.email } : null,
    isPremium,
    loading,
    error,
    team: team ? { membersCount: team.members?.length, rolesCount: team.roles?.length } : null
  });

  if (userLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <Loader2 className="animate-spin w-10 h-10 text-muted-foreground mb-4" />
      <div className="text-lg text-muted-foreground">Loading user data...</div>
    </div>
  );

  if (!user) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <ShieldCheck className="w-10 h-10 text-red-500 mb-4" />
      <div className="text-lg text-red-500">Please log in to access Team Management.</div>
      <Button className="mt-4" onClick={() => router.push("/auth/login")}>Login</Button>
    </div>
  );

  if (!isPremium) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <ShieldCheck className="w-10 h-10 text-red-500 mb-4" />
      <div className="text-lg text-red-500">Upgrade to Premium to access Team Management.</div>
      <Button className="mt-4" onClick={() => router.push("/dashboard/plans")}>Upgrade to Premium</Button>
    </div>
  );

  const { role: myRole, permissions: myPermissions, can } = useTeamPermissions(team, user);
  // Example usage: can('edit'), can('delete'), etc.

  // Show UI even if loading, but with loading indicators
  return (
    <div className="container mx-auto py-8 px-2 sm:px-4 lg:px-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="w-8 h-8 text-primary" />
              </div>
              Team Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage your team members, roles, and permissions
            </p>
          </div>
          <Button onClick={() => setShowAddDialog(true)} className="hidden sm:flex">
            <Plus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Members</p>
                  <p className="text-2xl font-bold">{team?.members?.length || 0}</p>
                </div>
                <Users className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Members</p>
                  <p className="text-2xl font-bold text-green-600">
                    {team?.members?.filter((m: any) => m.status === 'active').length || 0}
                  </p>
                </div>
                <UserCheck className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Invites</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {team?.members?.filter((m: any) => m.status === 'pending').length || 0}
                  </p>
                </div>
                <Mail className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Roles</p>
                  <p className="text-2xl font-bold">{roles.length}</p>
                </div>
                <ShieldCheck className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-red-500" />
            <span className="text-red-700 font-medium">Error: {error}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
              className="ml-auto"
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="members" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="members" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Members
          </TabsTrigger>
          <TabsTrigger value="roles" className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            Roles & Permissions
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Activity Logs
          </TabsTrigger>
        </TabsList>

        {/* Members Tab */}
        <TabsContent value="members" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search members..."
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    {ROLES.map(role => (
                      <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {/* Add Member Button (show only if can upload) */}
                {can('upload') && (
                  <Button onClick={() => setShowAddDialog(true)} className="sm:hidden">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Member
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Members Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="animate-spin w-8 h-8 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Loading team members...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMembers.map((member: any) => (
                <Card key={member._id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src="" />
                          <AvatarFallback className="text-sm font-semibold">
                            {getInitials(member.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">{member.name}</h3>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                      {/* Edit/Delete Buttons for each member (show only if can edit/delete) */}
                      <div className="flex items-center gap-1">
                        {can('edit') && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              setEditMember(member);
                              setEditForm({
                                name: member.name,
                                email: member.email,
                                role: member.role,
                                permissions: member.permissions,
                                status: member.status,
                              });
                            }}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                        )}
                        {can('delete') && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setDeleteMember(member)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Role</span>
                        <Badge className={getRoleColor(member.role)}>
                          {member.role}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Status</span>
                        <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                          {member.status === 'active' ? (
                            <UserCheck className="w-3 h-3 mr-1" />
                          ) : (
                            <Mail className="w-3 h-3 mr-1" />
                          )}
                          {member.status}
                        </Badge>
                      </div>

                      {member.lastActive && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Last Active</span>
                          <span className="text-sm">{new Date(member.lastActive).toLocaleDateString()}</span>
                        </div>
                      )}

                      <Separator />

                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Permissions</p>
                        <div className="flex flex-wrap gap-1">
                          {member.permissions.map((permission: string) => {
                            const Icon = getPermissionIcon(permission);
                            return (
                              <Badge key={permission} variant="outline" className="text-xs">
                                <Icon className="w-3 h-3 mr-1" />
                                {PERMISSIONS.find(p => p.value === permission)?.label}
                              </Badge>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!loading && filteredMembers.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No members found</h3>
                <p className="text-muted-foreground mb-4">
                  {team?.members?.length === 0
                    ? "Get started by adding your first team member"
                    : "Try adjusting your search or filters"
                  }
                </p>
                {team?.members?.length === 0 && (
                  <Button onClick={() => setShowAddDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Member
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Roles Tab */}
        <TabsContent value="roles" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">Roles & Permissions</h2>
              <p className="text-muted-foreground">Manage team roles and their permissions</p>
            </div>
            <Button onClick={() => {
              setShowRoleDialog(true);
              setRoleForm({ role: "", permissions: [] });
              setEditingRole(null);
            }}>
              <PlusCircle className="w-4 h-4 mr-2" />
              Add Role
            </Button>
          </div>

          {rolesLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="animate-spin w-8 h-8 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Loading roles...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {roles.map((role: any) => (
                <Card key={role.role} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{role.role}</h3>
                        <p className="text-sm text-muted-foreground">
                          {role.permissions.length} permissions
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            setShowRoleDialog(true);
                            setRoleForm({ role: role.role, permissions: role.permissions });
                            setEditingRole(role.role);
                          }}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDeleteRole(role.role)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">Permissions</p>
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.map((permission: string) => {
                          const Icon = getPermissionIcon(permission);
                          return (
                            <Badge key={permission} variant="outline" className="text-xs">
                              <Icon className="w-3 h-3 mr-1" />
                              {PERMISSIONS.find(p => p.value === permission)?.label}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!rolesLoading && roles.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <ShieldCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No roles defined</h3>
                <p className="text-muted-foreground mb-4">
                  Create roles to organize your team's permissions
                </p>
                <Button onClick={() => {
                  setShowRoleDialog(true);
                  setRoleForm({ role: "", permissions: [] });
                  setEditingRole(null);
                }}>
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Create First Role
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Activity Logs Tab */}
        <TabsContent value="activity" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">Activity Logs</h2>
              <p className="text-muted-foreground">Track team activities and changes</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search logs..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {logsLoading ? (
                <div className="p-8 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                  <p className="text-muted-foreground">Loading activity logs...</p>
                </div>
              ) : filteredLogs.length > 0 ? (
                <div className="divide-y">
                  {filteredLogs.map((log: any) => (
                    <div key={log._id || log.timestamp} className="p-4 hover:bg-muted/50">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <Activity className="w-4 h-4 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">
                                {log.memberId
                                  ? (team?.members?.find((m: any) => m._id === log.memberId)?.name || "Unknown")
                                  : "System"
                                }
                              </span>
                              <Badge variant="outline" className="text-xs">
                                {log.action}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{log.details}</p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {log.timestamp ? new Date(log.timestamp).toLocaleString() : "-"}
                              </p>
                              {log.ip && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Globe className="w-3 h-3" />
                                  {log.ip} {log.location ? `(${log.location})` : ''}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No activity logs</h3>
                  <p className="text-muted-foreground">
                    {logs.length === 0
                      ? "Activity logs will appear here as your team uses the platform"
                      : "No logs match your search criteria"
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Member Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add Team Member
            </DialogTitle>
            <DialogDescription>
              Invite a new team member with specific roles and permissions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input
                placeholder="Enter full name"
                value={addForm.name}
                onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
                disabled={adding}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                placeholder="Enter email address"
                type="email"
                value={addForm.email}
                onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))}
                disabled={adding}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select
                value={addForm.role}
                onValueChange={role => setAddForm(f => ({ ...f, role }))}
                disabled={adding}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map(r => (
                    <SelectItem key={r.value} value={r.value}>
                      <div className="flex items-center gap-2">
                        <r.icon className="w-4 h-4" />
                        {r.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Permissions</label>
              <div className="grid grid-cols-2 gap-2">
                {PERMISSIONS.map(p => {
                  const Icon = p.icon;
                  return (
                    <Button
                      key={p.value}
                      type="button"
                      size="sm"
                      variant={addForm.permissions.includes(p.value) ? "default" : "outline"}
                      onClick={() => setAddForm(f => ({
                        ...f,
                        permissions: f.permissions.includes(p.value)
                          ? f.permissions.filter(val => val !== p.value)
                          : [...f.permissions, p.value]
                      }))}
                      disabled={adding}
                      className="justify-start"
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {p.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)} disabled={adding}>
              Cancel
            </Button>
            <Button onClick={handleAddMember} disabled={adding || !addForm.name || !addForm.email || !addForm.role || !addForm.permissions.length}>
              {adding ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />} Invite Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog open={!!editMember} onOpenChange={v => { if (!v) setEditMember(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              Edit Team Member
            </DialogTitle>
            <DialogDescription>
              Update member details, role, permissions, or status.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input
                placeholder="Enter full name"
                value={editForm.name}
                onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                disabled={editing}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                placeholder="Enter email address"
                type="email"
                value={editForm.email}
                onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))}
                disabled={editing}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select
                value={editForm.role}
                onValueChange={role => setEditForm(f => ({ ...f, role }))}
                disabled={editing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map(r => (
                    <SelectItem key={r.value} value={r.value}>
                      <div className="flex items-center gap-2">
                        <r.icon className="w-4 h-4" />
                        {r.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={editForm.status}
                onValueChange={status => setEditForm(f => ({ ...f, status }))}
                disabled={editing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Pending
                    </div>
                  </SelectItem>
                  <SelectItem value="active">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4" />
                      Active
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Permissions</label>
              <div className="grid grid-cols-2 gap-2">
                {PERMISSIONS.map(p => {
                  const Icon = p.icon;
                  return (
                    <Button
                      key={p.value}
                      type="button"
                      size="sm"
                      variant={editForm.permissions.includes(p.value) ? "default" : "outline"}
                      onClick={() => setEditForm(f => ({
                        ...f,
                        permissions: f.permissions.includes(p.value)
                          ? f.permissions.filter(val => val !== p.value)
                          : [...f.permissions, p.value]
                      }))}
                      disabled={editing}
                      className="justify-start"
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {p.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditMember(null)} disabled={editing}>
              Cancel
            </Button>
            <Button onClick={handleEditMember} disabled={editing || !editForm.name || !editForm.email || !editForm.role || !editForm.permissions.length}>
              {editing ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Pencil className="w-4 h-4 mr-2" />} Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Member Confirmation Dialog */}
      <Dialog open={!!deleteMember} onOpenChange={v => { if (!v) setDeleteMember(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserX className="w-5 h-5 text-red-500" />
              Remove Team Member
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to remove <strong>{deleteMember?.name}</strong> from your team? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteMember(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRemoveMember} disabled={deleting}>
              {deleting ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />} Remove Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Role Dialog */}
      <Dialog open={showRoleDialog} onOpenChange={v => { if (!v) { setShowRoleDialog(false); setEditingRole(null); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              {editingRole ? "Edit Role" : "Add Role"}
            </DialogTitle>
            <DialogDescription>
              {editingRole ? "Update role permissions." : "Create a new role with specific permissions."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Role Name</label>
              <Input
                placeholder="Enter role name"
                value={roleForm.role}
                onChange={e => setRoleForm(f => ({ ...f, role: e.target.value }))}
                disabled={roleSaving || !!editingRole}
                readOnly={!!editingRole}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Permissions</label>
              <div className="grid grid-cols-2 gap-2">
                {PERMISSIONS.map(p => {
                  const Icon = p.icon;
                  return (
                    <Button
                      key={p.value}
                      type="button"
                      size="sm"
                      variant={roleForm.permissions.includes(p.value) ? "default" : "outline"}
                      onClick={() => setRoleForm(f => ({
                        ...f,
                        permissions: f.permissions.includes(p.value)
                          ? f.permissions.filter(val => val !== p.value)
                          : [...f.permissions, p.value]
                      }))}
                      disabled={roleSaving}
                      className="justify-start"
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {p.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowRoleDialog(false); setEditingRole(null); }} disabled={roleSaving}>
              Cancel
            </Button>
            <Button onClick={handleSaveRole} disabled={roleSaving || !roleForm.role || !roleForm.permissions.length}>
              {roleSaving ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <PlusCircle className="w-4 h-4 mr-2" />} {editingRole ? "Save Changes" : "Add Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Role Confirmation Dialog */}
      <Dialog open={!!deleteRole} onOpenChange={v => { if (!v) setDeleteRole(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-red-500" />
              Delete Role
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the role <strong>"{deleteRole}"</strong>? This action cannot be undone and may affect team members with this role.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteRole(null)} disabled={roleDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteRole} disabled={roleDeleting}>
              {roleDeleting ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />} Delete Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}