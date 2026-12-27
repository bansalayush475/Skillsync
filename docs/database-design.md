# Database Design

The initial Prisma schema contains University, User, StudentProfile, Skill, UserSkill, Project, ProjectRole, ProjectRoleSkill, Application, Team and TeamMember.

Important constraints:
- Unique user email.
- Unique university slug.
- Unique user-skill pair.
- Unique project-role-skill pair.
- Unique application per user and project role.
- Unique team per project.
- Unique user membership per team.

Before production, add a database-level integrity rule or transactional service validation ensuring an Application's projectId matches its ProjectRole.projectId. Accepting applications must be transactional and must prevent `filled` from exceeding `openings`.
