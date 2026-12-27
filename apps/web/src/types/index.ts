export type Proficiency = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";

export type ProjectType =
  | "HACKATHON"
  | "RESEARCH"
  | "PERSONAL"
  | "STARTUP"
  | "OPEN_SOURCE";

export type ProjectStatus =
  | "DRAFT"
  | "OPEN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "ARCHIVED";

export type ApplicationStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface BuilderProfile {
  id: string;
  email: string;
  initials: string;
  avatarUrl?: string;
  fullName: string;
  headline: string;
  university: string;
  department: string;
  graduationYear?: number | null;
  timezone: string;
  availabilityHrs: number;
  bio: string;
  skills: string[];
  openTo: ProjectType[];
  githubHandle: string;
  createdAt: string;
}

export interface ProjectRole {
  id: string;
  projectId: string;
  title: string;
  description: string;
  openings: number;
  filled: number;
  minLevel: Proficiency;
  requiredSkills: string[];
}

export interface ProjectItem {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerInitials: string;
  ownerAvatarUrl?: string;
  university: string;
  title: string;
  tagline: string;
  description: string;
  type: ProjectType;
  status: ProjectStatus;
  deadline: string;
  commitment: string;
  tags: string[];
  repoUrl?: string;
  roles: ProjectRole[];
  createdAt: string;
}

export interface UserApplication {
  id: string;
  projectId: string;
  projectTitle: string;
  projectType: ProjectType;
  roleId: string;
  roleTitle: string;
  userId: string;
  coverMessage: string;
  status: ApplicationStatus;
  submittedAt: string;
}

export interface TeamInvite {
  id: string;
  senderId: string;
  senderName?: string;
  builderId: string;
  builderName: string;
  projectId: string;
  projectTitle: string;
  roleTitle: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  sentAt: string;
}

export interface IncomingRequest {
  id: string;
  projectId: string;
  projectTitle: string;
  projectType: ProjectType;
  roleId: string;
  roleTitle: string;
  applicantId: string;
  applicantName: string;
  applicantInitials: string;
  applicantAvatarUrl?: string;
  applicantUniversity: string;
  coverMessage: string;
  status: ApplicationStatus;
  submittedAt: string;
}

export interface WorkspaceTask {
  id: string;
  ownerId: string;
  projectId?: string | null;
  projectTitle: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueLabel: string;
  tag: string;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  university: string;
  department: string;
  initials: string;
  provider: "email" | "google";
  avatarUrl?: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "warning";
}
