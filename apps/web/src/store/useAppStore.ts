import { create } from "zustand";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import type {
  AuthUser,
  BuilderProfile,
  IncomingRequest,
  Proficiency,
  ProjectItem,
  ProjectType,
  TaskPriority,
  TaskStatus,
  TeamInvite,
  ToastItem,
  UserApplication,
  WorkspaceTask,
} from "../types";

export type DbStatus = "loading" | "connected" | "needs_schema" | "error";

interface CreateProjectRoleInput {
  title: string;
  description: string;
  minLevel: Proficiency;
  requiredSkills: string[];
}

interface CreateProjectInput {
  title: string;
  tagline: string;
  description: string;
  type: ProjectType;
  commitment: string;
  deadline: string;
  repoUrl?: string;
  tags: string[];
  roles: CreateProjectRoleInput[];
}

interface AppState {
  theme: "dark" | "light";
  user: AuthUser | null;
  authReady: boolean;

  dbStatus: DbStatus;
  dbError: string | null;

  builders: BuilderProfile[];
  projects: ProjectItem[];
  applications: UserApplication[];
  incomingRequests: IncomingRequest[];
  invites: TeamInvite[];
  receivedInvites: TeamInvite[];
  tasks: WorkspaceTask[];
  toasts: ToastItem[];

  isAuthOpen: boolean;
  authMode: "signin" | "signup";
  isCommandOpen: boolean;
  isCreateProjectOpen: boolean;
  isProfileModalOpen: boolean;
  isLogoutConfirmOpen: boolean;
  selectedProjectId: string | null;
  selectedBuilderId: string | null;

  setTheme: (theme: "dark" | "light") => void;
  toggleTheme: () => void;
  openAuth: (mode?: "signin" | "signup") => void;
  closeAuth: () => void;
  setCommandOpen: (open: boolean) => void;
  setCreateProjectOpen: (open: boolean) => void;
  setProfileModalOpen: (open: boolean) => void;
  setLogoutConfirmOpen: (open: boolean) => void;
  setSelectedProjectId: (id: string | null) => void;
  setSelectedBuilderId: (id: string | null) => void;

  // Supabase bootstrap & sync
  initSupabase: () => () => void;
  fetchPublicData: () => Promise<void>;
  fetchUserData: (userId: string) => Promise<void>;

  // Auth
  signUpWithEmail: (input: {
    fullName: string;
    email: string;
    password: string;
    university: string;
    department: string;
  }) => Promise<{ ok: boolean; error?: string; needsEmailConfirm?: boolean }>;
  signInWithEmail: (input: {
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;

  // CRUD
  updateMyProfile: (input: {
    headline: string;
    university: string;
    department: string;
    bio: string;
    skills: string[];
    availabilityHrs: number;
    githubHandle: string;
  }) => Promise<boolean>;
  createProject: (input: CreateProjectInput) => Promise<ProjectItem | null>;
  updateProjectStatus: (projectId: string, status: ProjectItem["status"]) => Promise<boolean>;
  deleteProject: (projectId: string) => Promise<boolean>;
  applyToRole: (projectId: string, roleId: string, coverMessage: string) => Promise<boolean>;
  reviewApplication: (applicationId: string, decision: "ACCEPTED" | "REJECTED") => Promise<boolean>;
  withdrawApplication: (applicationId: string) => Promise<void>;
  inviteBuilder: (builderId: string, projectId: string, roleTitle: string) => Promise<boolean>;
  respondToInvite: (inviteId: string, decision: "ACCEPTED" | "DECLINED") => Promise<boolean>;
  addTask: (input: {
    title: string;
    priority: TaskPriority;
    tag: string;
    dueLabel: string;
    projectTitle?: string;
    projectId?: string | null;
  }) => Promise<boolean>;
  moveTask: (taskId: string, status: TaskStatus) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;

  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
}

const THEME_STORAGE_KEY = "skillsync-theme";

function loadInitialTheme(): "dark" | "light" {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function makeInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "SB"
  );
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    Boolean(err.message?.includes("Could not find the table")) ||
    Boolean(err.message?.includes("does not exist"))
  );
}

function mapSupabaseUser(authUser: User, profileRow?: Record<string, unknown> | null): AuthUser {
  const meta = authUser.user_metadata ?? {};
  const appMeta = authUser.app_metadata ?? {};
  const fullName =
    (profileRow?.full_name as string) ||
    (meta.full_name as string) ||
    (meta.name as string) ||
    authUser.email?.split("@")[0] ||
    "Student Builder";

  return {
    id: authUser.id,
    fullName,
    email: authUser.email ?? "",
    university: (profileRow?.university as string) || (meta.university as string) || "",
    department: (profileRow?.department as string) || (meta.department as string) || "",
    initials: (profileRow?.initials as string) || makeInitials(fullName),
    provider: appMeta.provider === "google" ? "google" : "email",
    avatarUrl: (profileRow?.avatar_url as string) || (meta.avatar_url as string) || undefined,
  };
}

export const useAppStore = create<AppState>()((set, get) => ({
  theme: loadInitialTheme(),
  user: null,
  authReady: false,

  dbStatus: "loading",
  dbError: null,

  builders: [],
  projects: [],
  applications: [],
  incomingRequests: [],
  invites: [],
  receivedInvites: [],
  tasks: [],
  toasts: [],

  isAuthOpen: false,
  authMode: "signin",
  isCommandOpen: false,
  isCreateProjectOpen: false,
  isProfileModalOpen: false,
  isLogoutConfirmOpen: false,
  selectedProjectId: null,
  selectedBuilderId: null,

  setTheme: (theme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
    set({ theme });
  },
  toggleTheme: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    get().setTheme(next);
  },
  openAuth: (mode = "signin") => set({ isAuthOpen: true, authMode: mode }),
  closeAuth: () => set({ isAuthOpen: false }),
  setCommandOpen: (open) => set({ isCommandOpen: open }),
  setProfileModalOpen: (open) => set({ isProfileModalOpen: open }),
  setLogoutConfirmOpen: (open) => set({ isLogoutConfirmOpen: open }),
  setCreateProjectOpen: (open) => {
    if (open && !get().user) {
      get().pushToast({
        title: "Sign in required",
        description: "Create an account or sign in to publish a project.",
        variant: "info",
      });
      set({ isAuthOpen: true, authMode: "signin" });
      return;
    }
    set({ isCreateProjectOpen: open });
  },
  setSelectedProjectId: (id) => set({ selectedProjectId: id }),
  setSelectedBuilderId: (id) => set({ selectedBuilderId: id }),

  initSupabase: () => {
    let active = true;

    const hydrateSession = async (authUser: User | null) => {
      if (!active) return;
      if (!authUser) {
        set({
          user: null,
          applications: [],
          incomingRequests: [],
          invites: [],
          receivedInvites: [],
          tasks: [],
          authReady: true,
        });
        return;
      }

      const { data: profileRow } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();

      // Ensure profile exists even if trigger wasn't run yet
      if (!profileRow && get().dbStatus === "connected") {
        const mapped = mapSupabaseUser(authUser, null);
        await supabase.from("profiles").upsert({
          id: mapped.id,
          email: mapped.email,
          full_name: mapped.fullName,
          initials: mapped.initials,
          avatar_url: mapped.avatarUrl ?? null,
          provider: mapped.provider,
          university: mapped.university,
          department: mapped.department,
        });
      }

      set({ user: mapSupabaseUser(authUser, profileRow), authReady: true });
      await get().fetchUserData(authUser.id);
    };

    void (async () => {
      await get().fetchPublicData();
      const { data } = await supabase.auth.getSession();
      await hydrateSession(data.session?.user ?? null);
    })();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void (async () => {
        await hydrateSession(session?.user ?? null);
        await get().fetchPublicData();
      })();
    });

    // Live realtime updates across projects, roles, applications & invites
    const realtimeChannel = supabase
      .channel("skillsync-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "projects" },
        () => {
          void get().fetchPublicData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "project_roles" },
        () => {
          void get().fetchPublicData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "applications" },
        () => {
          const uid = get().user?.id;
          if (uid) void get().fetchUserData(uid);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "invites" },
        () => {
          const uid = get().user?.id;
          if (uid) void get().fetchUserData(uid);
        }
      )
      .subscribe();

    return () => {
      active = false;
      listener.subscription.unsubscribe();
      void supabase.removeChannel(realtimeChannel);
    };
  },

  fetchPublicData: async () => {
    try {
      const [profilesRes, projectsRes, rolesRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("projects").select("*").order("created_at", { ascending: false }),
        supabase.from("project_roles").select("*").order("created_at", { ascending: true }),
      ]);

      const firstErr = profilesRes.error || projectsRes.error || rolesRes.error;
      if (firstErr) {
        if (isMissingTableError(firstErr)) {
          set({
            dbStatus: "needs_schema",
            dbError: "Database tables not found. Run supabase/schema.sql in Supabase SQL Editor.",
            builders: [],
            projects: [],
          });
        } else if (firstErr.code === "42501") {
          set({
            dbStatus: "error",
            dbError:
              "Permission denied on Supabase tables. Run the GRANT SQL block in supabase/schema.sql via Supabase SQL Editor.",
            builders: [],
            projects: [],
          });
        } else {
          set({ dbStatus: "error", dbError: firstErr.message });
        }
        return;
      }

      const profileRows = profilesRes.data ?? [];
      const profileMap = new Map<string, Record<string, unknown>>();
      for (const row of profileRows) {
        profileMap.set(row.id as string, row);
      }

      const builders: BuilderProfile[] = profileRows.map((row) => ({
        id: row.id as string,
        email: (row.email as string) ?? "",
        fullName: (row.full_name as string) ?? "Student Builder",
        initials: (row.initials as string) || makeInitials((row.full_name as string) ?? "SB"),
        avatarUrl: (row.avatar_url as string) || undefined,
        headline: (row.headline as string) || "University Builder",
        university: (row.university as string) || "Independent",
        department: (row.department as string) || "Engineering",
        graduationYear: (row.graduation_year as number | null) ?? null,
        timezone: (row.timezone as string) || "UTC+5:30",
        availabilityHrs: (row.availability_hrs as number) ?? 10,
        bio: (row.bio as string) || "",
        skills: Array.isArray(row.skills) ? (row.skills as string[]) : [],
        openTo: Array.isArray(row.open_to) ? (row.open_to as ProjectType[]) : ["HACKATHON"],
        githubHandle: (row.github_handle as string) || "",
        createdAt: row.created_at ? timeAgo(row.created_at as string) : "Recently",
      }));

      const rolesByProject = new Map<string, ProjectItem["roles"]>();
      for (const role of rolesRes.data ?? []) {
        const pid = role.project_id as string;
        const list = rolesByProject.get(pid) ?? [];
        list.push({
          id: role.id as string,
          projectId: pid,
          title: role.title as string,
          description: (role.description as string) ?? "",
          openings: (role.openings as number) ?? 1,
          filled: (role.filled as number) ?? 0,
          minLevel: (role.min_level as Proficiency) ?? "INTERMEDIATE",
          requiredSkills: Array.isArray(role.required_skills)
            ? (role.required_skills as string[])
            : [],
        });
        rolesByProject.set(pid, list);
      }

      const projects: ProjectItem[] = (projectsRes.data ?? []).map((row) => {
        const owner = profileMap.get(row.owner_id as string);
        const ownerName = (owner?.full_name as string) || "Project Owner";
        return {
          id: row.id as string,
          ownerId: row.owner_id as string,
          ownerName,
          ownerInitials: (owner?.initials as string) || makeInitials(ownerName),
          ownerAvatarUrl: (owner?.avatar_url as string) || undefined,
          university: (row.university as string) || (owner?.university as string) || "University",
          title: row.title as string,
          tagline: (row.tagline as string) ?? "",
          description: (row.description as string) ?? "",
          type: (row.type as ProjectType) ?? "PERSONAL",
          status: (row.status as ProjectItem["status"]) ?? "OPEN",
          deadline: (row.deadline as string) || "Rolling",
          commitment: (row.commitment as string) || "6–8 hrs/wk",
          tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
          repoUrl: (row.repo_url as string) || undefined,
          roles: rolesByProject.get(row.id as string) ?? [],
          createdAt: row.created_at ? timeAgo(row.created_at as string) : "Recently",
        };
      });

      set({
        dbStatus: "connected",
        dbError: null,
        builders,
        projects,
      });
    } catch (err) {
      set({
        dbStatus: "error",
        dbError: err instanceof Error ? err.message : "Failed to connect to Supabase",
      });
    }
  },

  fetchUserData: async (userId: string) => {
    const [appsRes, invitesRes, tasksRes] = await Promise.all([
      supabase
        .from("applications")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("invites")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("tasks")
        .select("*")
        .eq("owner_id", userId)
        .order("created_at", { ascending: false }),
    ]);

    const { projects, builders } = get();
    const myProjectIds = new Set(projects.filter((p) => p.ownerId === userId).map((p) => p.id));

    const allApps = appsRes.data ?? [];

    const applications: UserApplication[] = allApps
      .filter((row) => row.user_id === userId)
      .map((row) => {
        const proj = projects.find((p) => p.id === row.project_id);
        const role = proj?.roles.find((r) => r.id === row.role_id);
        return {
          id: row.id as string,
          projectId: row.project_id as string,
          projectTitle: proj?.title ?? "Project",
          projectType: proj?.type ?? "PERSONAL",
          roleId: row.role_id as string,
          roleTitle: role?.title ?? "Collaborator",
          userId: row.user_id as string,
          coverMessage: (row.cover_message as string) ?? "",
          status: row.status as UserApplication["status"],
          submittedAt: row.created_at ? timeAgo(row.created_at as string) : "Recently",
        };
      });

    const incomingRequests: IncomingRequest[] = allApps
      .filter((row) => myProjectIds.has(row.project_id as string) && row.user_id !== userId)
      .map((row) => {
        const proj = projects.find((p) => p.id === row.project_id);
        const role = proj?.roles.find((r) => r.id === row.role_id);
        const applicant = builders.find((b) => b.id === row.user_id);
        return {
          id: row.id as string,
          projectId: row.project_id as string,
          projectTitle: proj?.title ?? "Project",
          projectType: proj?.type ?? "PERSONAL",
          roleId: row.role_id as string,
          roleTitle: role?.title ?? "Collaborator",
          applicantId: row.user_id as string,
          applicantName: applicant?.fullName ?? "Student Builder",
          applicantInitials: applicant?.initials ?? "SB",
          applicantAvatarUrl: applicant?.avatarUrl,
          applicantUniversity: applicant?.university ?? "University",
          coverMessage: (row.cover_message as string) ?? "",
          status: row.status as IncomingRequest["status"],
          submittedAt: row.created_at ? timeAgo(row.created_at as string) : "Recently",
        };
      });

    const allInvites = invitesRes.data ?? [];
    const mapInvite = (row: Record<string, unknown>): TeamInvite => {
      const builder = builders.find((b) => b.id === row.builder_id);
      const sender = builders.find((b) => b.id === row.sender_id);
      const proj = projects.find((p) => p.id === row.project_id);
      return {
        id: row.id as string,
        senderId: row.sender_id as string,
        senderName: sender?.fullName ?? "Project Owner",
        builderId: row.builder_id as string,
        builderName: builder?.fullName ?? "Builder",
        projectId: row.project_id as string,
        projectTitle: proj?.title ?? "Project",
        roleTitle: (row.role_title as string) ?? "Collaborator",
        status: (row.status as TeamInvite["status"]) ?? "PENDING",
        sentAt: row.created_at ? timeAgo(row.created_at as string) : "Recently",
      };
    };

    const invites = allInvites.filter((row) => row.sender_id === userId).map(mapInvite);
    const receivedInvites = allInvites.filter((row) => row.builder_id === userId).map(mapInvite);

    const tasks: WorkspaceTask[] = (tasksRes.data ?? []).map((row) => ({
      id: row.id as string,
      ownerId: row.owner_id as string,
      projectId: (row.project_id as string | null) ?? null,
      projectTitle: (row.project_title as string) ?? "General",
      title: row.title as string,
      status: row.status as TaskStatus,
      priority: row.priority as TaskPriority,
      dueLabel: (row.due_label as string) ?? "Next week",
      tag: (row.tag as string) ?? "Engineering",
      createdAt: row.created_at ? timeAgo(row.created_at as string) : "Recently",
    }));

    set({ applications, incomingRequests, invites, receivedInvites, tasks });
  },

  signUpWithEmail: async ({ fullName, email, password, university, department }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          university: university.trim(),
          department: department.trim(),
        },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.session?.user) {
      set({ isAuthOpen: false });
      get().pushToast({
        title: `Welcome, ${fullName.trim().split(" ")[0]}`,
        description: "Your account is saved in Supabase.",
        variant: "success",
      });
      return { ok: true };
    }

    return { ok: true, needsEmailConfirm: true };
  },

  signInWithEmail: async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.user) {
      set({ isAuthOpen: false });
      get().pushToast({
        title: "Signed in",
        description: `Connected as ${data.user.email}`,
        variant: "success",
      });
    }
    return { ok: true };
  },

  signInWithGoogle: async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/workspace`,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({
      user: null,
      applications: [],
      incomingRequests: [],
      invites: [],
      receivedInvites: [],
      tasks: [],
    });
    get().pushToast({
      title: "Signed out",
      variant: "info",
    });
  },

  updateMyProfile: async (input) => {
    const user = get().user;
    if (!user) return false;

    const { error } = await supabase
      .from("profiles")
      .update({
        headline: input.headline.trim() || "University Builder",
        university: input.university.trim(),
        department: input.department.trim(),
        bio: input.bio.trim(),
        skills: input.skills,
        availability_hrs: input.availabilityHrs,
        github_handle: input.githubHandle.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      get().pushToast({
        title: "Could not save profile",
        description: error.message,
        variant: "warning",
      });
      return false;
    }

    await get().fetchPublicData();
    set({
      user: {
        ...user,
        university: input.university.trim(),
        department: input.department.trim(),
      },
    });
    get().pushToast({
      title: "Profile saved",
      description: "Synced with Supabase database.",
      variant: "success",
    });
    return true;
  },

  createProject: async (input) => {
    const user = get().user;
    if (!user) {
      set({ isAuthOpen: true, authMode: "signin" });
      return null;
    }

    const { data: projectRow, error: projErr } = await supabase
      .from("projects")
      .insert({
        owner_id: user.id,
        title: input.title.trim(),
        tagline: input.tagline.trim(),
        description: input.description.trim(),
        type: input.type,
        status: "OPEN",
        university: user.university || "University",
        deadline: input.deadline.trim() || "Rolling",
        commitment: input.commitment.trim() || "6–8 hrs/wk",
        tags: input.tags,
        repo_url: input.repoUrl?.trim() || null,
      })
      .select()
      .single();

    if (projErr || !projectRow) {
      get().pushToast({
        title: "Failed to publish project",
        description: projErr?.message ?? "Check that supabase/schema.sql has been executed.",
        variant: "warning",
      });
      return null;
    }

    const roleRows = (input.roles.length > 0
      ? input.roles
      : [{ title: "Core Contributor", description: "", minLevel: "INTERMEDIATE" as Proficiency, requiredSkills: input.tags.slice(0, 3) }]
    ).map((role, index) => ({
      project_id: projectRow.id,
      title: role.title.trim() || `Role ${index + 1}`,
      description: role.description.trim(),
      openings: 1,
      filled: 0,
      min_level: role.minLevel,
      required_skills: role.requiredSkills.length > 0 ? role.requiredSkills : input.tags.slice(0, 3),
    }));

    const { error: roleErr } = await supabase.from("project_roles").insert(roleRows);

    if (roleErr) {
      get().pushToast({
        title: "Project saved, roles failed",
        description: roleErr.message,
        variant: "warning",
      });
    }

    await get().fetchPublicData();
    set({ isCreateProjectOpen: false });
    const created = get().projects.find((p) => p.id === projectRow.id) ?? null;

    get().pushToast({
      title: "Project published",
      description: `${input.title.trim()} is now live in Supabase.`,
      variant: "success",
    });

    return created;
  },

  updateProjectStatus: async (projectId, status) => {
    const user = get().user;
    if (!user) return false;

    const { error } = await supabase
      .from("projects")
      .update({ status })
      .eq("id", projectId)
      .eq("owner_id", user.id);

    if (error) {
      get().pushToast({
        title: "Could not update status",
        description: error.message,
        variant: "warning",
      });
      return false;
    }

    await get().fetchPublicData();
    get().pushToast({
      title: "Project status updated",
      description: `Marked as ${status.replace("_", " ").toLowerCase()}.`,
      variant: "success",
    });
    return true;
  },

  deleteProject: async (projectId) => {
    const user = get().user;
    if (!user) return false;

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", projectId)
      .eq("owner_id", user.id);

    if (error) {
      get().pushToast({
        title: "Delete failed",
        description: error.message,
        variant: "warning",
      });
      return false;
    }

    set((state) => ({
      projects: state.projects.filter((p) => p.id !== projectId),
      selectedProjectId: state.selectedProjectId === projectId ? null : state.selectedProjectId,
    }));
    await get().fetchUserData(user.id);
    get().pushToast({ title: "Project deleted", variant: "info" });
    return true;
  },

  applyToRole: async (projectId, roleId, coverMessage) => {
    const user = get().user;
    if (!user) {
      get().pushToast({
        title: "Sign in to apply",
        description: "Please sign in with Google or email first.",
        variant: "info",
      });
      set({ isAuthOpen: true, authMode: "signin" });
      return false;
    }

    const { error } = await supabase.from("applications").insert({
      project_id: projectId,
      role_id: roleId,
      user_id: user.id,
      cover_message: coverMessage.trim(),
      status: "PENDING",
    });

    if (error) {
      get().pushToast({
        title: error.code === "23505" ? "Already applied" : "Application failed",
        description:
          error.code === "23505"
            ? "You already applied to this role."
            : error.message,
        variant: "warning",
      });
      return false;
    }

    await get().fetchUserData(user.id);
    get().pushToast({
      title: "Application submitted",
      description: "Saved to Supabase.",
      variant: "success",
    });
    return true;
  },

  reviewApplication: async (applicationId, decision) => {
    const user = get().user;
    if (!user) return false;

    const req = get().incomingRequests.find((r) => r.id === applicationId);
    if (!req) return false;

    const { error } = await supabase
      .from("applications")
      .update({ status: decision })
      .eq("id", applicationId);

    if (error) {
      get().pushToast({
        title: "Action failed",
        description: error.message,
        variant: "warning",
      });
      return false;
    }

    if (decision === "ACCEPTED") {
      const proj = get().projects.find((p) => p.id === req.projectId);
      const role = proj?.roles.find((r) => r.id === req.roleId);
      if (role && role.filled < role.openings) {
        await supabase
          .from("project_roles")
          .update({ filled: role.filled + 1 })
          .eq("id", role.id);
      }
    }

    await get().fetchPublicData();
    await get().fetchUserData(user.id);
    get().pushToast({
      title: decision === "ACCEPTED" ? "Member approved" : "Request declined",
      description:
        decision === "ACCEPTED"
          ? `${req.applicantName} joined ${req.projectTitle} as ${req.roleTitle}.`
          : `Declined ${req.applicantName}'s request.`,
      variant: decision === "ACCEPTED" ? "success" : "info",
    });
    return true;
  },

  respondToInvite: async (inviteId, decision) => {
    const user = get().user;
    if (!user) return false;

    const inv = get().receivedInvites.find((i) => i.id === inviteId);
    const { error } = await supabase
      .from("invites")
      .update({ status: decision })
      .eq("id", inviteId)
      .eq("builder_id", user.id);

    if (error) {
      get().pushToast({
        title: "Could not respond",
        description: error.message,
        variant: "warning",
      });
      return false;
    }

    await get().fetchUserData(user.id);
    get().pushToast({
      title: decision === "ACCEPTED" ? "Invitation accepted" : "Invitation declined",
      description: inv ? `${inv.projectTitle} (${inv.roleTitle})` : undefined,
      variant: decision === "ACCEPTED" ? "success" : "info",
    });
    return true;
  },

  withdrawApplication: async (applicationId) => {
    const user = get().user;
    if (!user) return;

    const { error } = await supabase
      .from("applications")
      .update({ status: "WITHDRAWN" })
      .eq("id", applicationId)
      .eq("user_id", user.id);

    if (error) {
      get().pushToast({
        title: "Could not withdraw",
        description: error.message,
        variant: "warning",
      });
      return;
    }

    await get().fetchUserData(user.id);
    get().pushToast({ title: "Application withdrawn", variant: "info" });
  },

  inviteBuilder: async (builderId, projectId, roleTitle) => {
    const user = get().user;
    if (!user) {
      set({ isAuthOpen: true, authMode: "signin" });
      return false;
    }

    const { error } = await supabase.from("invites").insert({
      sender_id: user.id,
      builder_id: builderId,
      project_id: projectId,
      role_title: roleTitle.trim() || "Collaborator",
      status: "PENDING",
    });

    if (error) {
      get().pushToast({
        title: "Invite failed",
        description: error.message,
        variant: "warning",
      });
      return false;
    }

    await get().fetchUserData(user.id);
    get().pushToast({
      title: "Invitation sent",
      description: "Saved to Supabase.",
      variant: "success",
    });
    return true;
  },

  addTask: async ({ title, priority, tag, dueLabel, projectTitle, projectId }) => {
    const user = get().user;
    if (!user) {
      set({ isAuthOpen: true, authMode: "signin" });
      return false;
    }

    const { error } = await supabase.from("tasks").insert({
      owner_id: user.id,
      project_id: projectId ?? null,
      project_title: projectTitle?.trim() || "General",
      title: title.trim(),
      status: "TODO",
      priority,
      tag: tag.trim() || "Engineering",
      due_label: dueLabel.trim() || "Next week",
    });

    if (error) {
      get().pushToast({
        title: "Could not add task",
        description: error.message,
        variant: "warning",
      });
      return false;
    }

    await get().fetchUserData(user.id);
    get().pushToast({ title: "Task created", description: title.trim(), variant: "success" });
    return true;
  },

  moveTask: async (taskId, status) => {
    const user = get().user;
    if (!user) return;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, status, dueLabel: status === "DONE" ? "Completed" : t.dueLabel } : t
      ),
    }));

    const { error } = await supabase
      .from("tasks")
      .update({
        status,
        ...(status === "DONE" ? { due_label: "Completed" } : {}),
      })
      .eq("id", taskId)
      .eq("owner_id", user.id);

    if (error) {
      await get().fetchUserData(user.id);
      get().pushToast({ title: "Update failed", description: error.message, variant: "warning" });
    }
  },

  deleteTask: async (taskId) => {
    const user = get().user;
    if (!user) return;

    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", taskId)
      .eq("owner_id", user.id);

    if (error) {
      get().pushToast({ title: "Delete failed", description: error.message, variant: "warning" });
      return;
    }

    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== taskId) }));
    get().pushToast({ title: "Task deleted", variant: "info" });
  },

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts.slice(-3), { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4200);
  },

  dismissToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));
