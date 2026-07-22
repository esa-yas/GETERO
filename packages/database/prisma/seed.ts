import { PrismaClient, Prisma } from '@prisma/client';

/**
 * Seed password for admin@getero.local: ChangeMe!Admin1
 * Precomputed bcrypt hash (cost 10).
 */
const ADMIN_PASSWORD_HASH =
  '$2a$10$dtcgaqg1BNL8c1u15q4uDuizU.bgQd/1gApvkTMHUnDSw45nsgFL2';

const prisma = new PrismaClient();

const ROLE_DEFS = [
  {
    slug: 'SUPER_ADMIN',
    name: 'Super Admin',
    description: 'Platform-wide super administrator',
  },
  {
    slug: 'ORG_ADMIN',
    name: 'Organization Admin',
    description: 'Full access within an organization',
  },
  {
    slug: 'MANAGER',
    name: 'Manager',
    description: 'Team and departmental management',
  },
  {
    slug: 'EMPLOYEE',
    name: 'Employee',
    description: 'Standard employee access',
  },
  {
    slug: 'INSTRUCTOR',
    name: 'Instructor',
    description: 'LMS course instructor',
  },
  {
    slug: 'STUDENT',
    name: 'Student',
    description: 'LMS learner',
  },
  {
    slug: 'SALES_REP',
    name: 'Sales Representative',
    description: 'CRM sales access',
  },
] as const;

const PERMISSIONS: Array<{ module: string; action: string; description: string }> = [
  // Organization
  { module: 'org', action: 'read', description: 'View organization' },
  { module: 'org', action: 'manage', description: 'Manage organization settings' },
  { module: 'users', action: 'read', description: 'View users' },
  { module: 'users', action: 'manage', description: 'Manage users and invitations' },
  { module: 'roles', action: 'read', description: 'View roles' },
  { module: 'roles', action: 'manage', description: 'Manage roles and permissions' },
  { module: 'audit', action: 'read', description: 'View audit logs' },
  // CRM
  { module: 'crm', action: 'read', description: 'View CRM records' },
  { module: 'crm', action: 'write', description: 'Create and update CRM records' },
  { module: 'crm', action: 'manage', description: 'Full CRM administration' },
  { module: 'crm', action: 'delete', description: 'Delete CRM records' },
  // HRM
  { module: 'hrm', action: 'read', description: 'View HR records' },
  { module: 'hrm', action: 'write', description: 'Create and update HR records' },
  { module: 'hrm', action: 'manage', description: 'Full HR administration' },
  { module: 'hrm', action: 'approve', description: 'Approve leave and reviews' },
  // Projects
  { module: 'projects', action: 'read', description: 'View projects' },
  { module: 'projects', action: 'write', description: 'Create and update projects' },
  { module: 'projects', action: 'manage', description: 'Full project administration' },
  // LMS
  { module: 'lms', action: 'read', description: 'View courses and enrollments' },
  { module: 'lms', action: 'write', description: 'Create and update learning content' },
  { module: 'lms', action: 'manage', description: 'Full LMS administration' },
  { module: 'lms', action: 'instruct', description: 'Instruct and grade' },
  { module: 'lms', action: 'enroll', description: 'Enroll in courses' },
  // AI
  { module: 'ai', action: 'read', description: 'Use AI assistant' },
  { module: 'ai', action: 'manage', description: 'Manage knowledge base and workflows' },
  // Analytics
  { module: 'analytics', action: 'read', description: 'View dashboards and reports' },
  { module: 'analytics', action: 'manage', description: 'Manage dashboards and reports' },
  // Platform
  { module: 'api', action: 'manage', description: 'Manage API keys and webhooks' },
  { module: 'files', action: 'read', description: 'View files' },
  { module: 'files', action: 'write', description: 'Upload files' },
];

const ROLE_PERMISSION_MAP: Record<string, string[]> = {
  SUPER_ADMIN: PERMISSIONS.map((p) => `${p.module}:${p.action}`),
  ORG_ADMIN: PERMISSIONS.map((p) => `${p.module}:${p.action}`),
  MANAGER: [
    'org:read',
    'users:read',
    'roles:read',
    'crm:read',
    'crm:write',
    'hrm:read',
    'hrm:write',
    'hrm:approve',
    'projects:read',
    'projects:write',
    'projects:manage',
    'lms:read',
    'lms:enroll',
    'ai:read',
    'analytics:read',
    'files:read',
    'files:write',
  ],
  EMPLOYEE: [
    'org:read',
    'users:read',
    'crm:read',
    'hrm:read',
    'projects:read',
    'projects:write',
    'lms:read',
    'lms:enroll',
    'ai:read',
    'analytics:read',
    'files:read',
    'files:write',
  ],
  INSTRUCTOR: [
    'org:read',
    'lms:read',
    'lms:write',
    'lms:instruct',
    'ai:read',
    'files:read',
    'files:write',
  ],
  STUDENT: ['org:read', 'lms:read', 'lms:enroll', 'ai:read', 'files:read'],
  SALES_REP: [
    'org:read',
    'crm:read',
    'crm:write',
    'ai:read',
    'analytics:read',
    'files:read',
    'files:write',
  ],
};

async function main() {
  console.log('Seeding Getero database…');

  // Permissions (global)
  const permissionRecords = await Promise.all(
    PERMISSIONS.map((p) =>
      prisma.permission.upsert({
        where: { code: `${p.module}:${p.action}` },
        update: { description: p.description },
        create: {
          module: p.module,
          action: p.action,
          code: `${p.module}:${p.action}`,
          description: p.description,
        },
      }),
    ),
  );
  const permissionByCode = Object.fromEntries(
    permissionRecords.map((p) => [p.code, p]),
  );

  // Demo organization
  const org = await prisma.organization.upsert({
    where: { slug: 'acme-corp' },
    update: { name: 'Acme Corp', status: 'ACTIVE', plan: 'enterprise' },
    create: {
      name: 'Acme Corp',
      slug: 'acme-corp',
      domain: 'acme.local',
      status: 'ACTIVE',
      plan: 'enterprise',
      settings: {
        create: {
          timezone: 'America/New_York',
          locale: 'en-US',
          currency: 'USD',
          features: {
            crm: true,
            hrm: true,
            projects: true,
            lms: true,
            ai: true,
            analytics: true,
          },
        },
      },
    },
  });

  // Roles (org-scoped system roles)
  const roles = await Promise.all(
    ROLE_DEFS.map((r) =>
      prisma.role.upsert({
        where: {
          organizationId_slug: { organizationId: org.id, slug: r.slug },
        },
        update: { name: r.name, description: r.description, isSystem: true },
        create: {
          organizationId: org.id,
          name: r.name,
          slug: r.slug,
          description: r.description,
          isSystem: true,
        },
      }),
    ),
  );
  const roleBySlug = Object.fromEntries(roles.map((r) => [r.slug, r]));

  // Role ↔ Permission
  for (const [slug, codes] of Object.entries(ROLE_PERMISSION_MAP)) {
    const role = roleBySlug[slug];
    if (!role) continue;
    for (const code of codes) {
      const permission = permissionByCode[code];
      if (!permission) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  // Admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@getero.local' },
    update: {
      passwordHash: ADMIN_PASSWORD_HASH,
      isActive: true,
      emailVerified: new Date(),
    },
    create: {
      email: 'admin@getero.local',
      passwordHash: ADMIN_PASSWORD_HASH,
      isActive: true,
      emailVerified: new Date(),
      profile: {
        create: {
          firstName: 'Ada',
          lastName: 'Admin',
          displayName: 'Ada Admin',
          jobTitle: 'Chief Operating Officer',
        },
      },
    },
  });

  await prisma.userRole.upsert({
    where: {
      organizationId_userId_roleId: {
        organizationId: org.id,
        userId: admin.id,
        roleId: roleBySlug.ORG_ADMIN!.id,
      },
    },
    update: {},
    create: {
      organizationId: org.id,
      userId: admin.id,
      roleId: roleBySlug.ORG_ADMIN!.id,
    },
  });

  // Also grant SUPER_ADMIN for demo convenience
  await prisma.userRole.upsert({
    where: {
      organizationId_userId_roleId: {
        organizationId: org.id,
        userId: admin.id,
        roleId: roleBySlug.SUPER_ADMIN!.id,
      },
    },
    update: {},
    create: {
      organizationId: org.id,
      userId: admin.id,
      roleId: roleBySlug.SUPER_ADMIN!.id,
    },
  });

  // Sample users
  const salesRep = await prisma.user.upsert({
    where: { email: 'sales@acme.local' },
    update: {},
    create: {
      email: 'sales@acme.local',
      passwordHash: ADMIN_PASSWORD_HASH,
      isActive: true,
      emailVerified: new Date(),
      profile: {
        create: {
          firstName: 'Sam',
          lastName: 'Seller',
          displayName: 'Sam Seller',
          jobTitle: 'Account Executive',
        },
      },
    },
  });

  await prisma.userRole.upsert({
    where: {
      organizationId_userId_roleId: {
        organizationId: org.id,
        userId: salesRep.id,
        roleId: roleBySlug.SALES_REP!.id,
      },
    },
    update: {},
    create: {
      organizationId: org.id,
      userId: salesRep.id,
      roleId: roleBySlug.SALES_REP!.id,
    },
  });

  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@acme.local' },
    update: {},
    create: {
      email: 'instructor@acme.local',
      passwordHash: ADMIN_PASSWORD_HASH,
      isActive: true,
      emailVerified: new Date(),
      profile: {
        create: {
          firstName: 'Ivy',
          lastName: 'Instructor',
          displayName: 'Ivy Instructor',
          jobTitle: 'Learning Lead',
        },
      },
    },
  });

  await prisma.userRole.upsert({
    where: {
      organizationId_userId_roleId: {
        organizationId: org.id,
        userId: instructor.id,
        roleId: roleBySlug.INSTRUCTOR!.id,
      },
    },
    update: {},
    create: {
      organizationId: org.id,
      userId: instructor.id,
      roleId: roleBySlug.INSTRUCTOR!.id,
    },
  });

  // Departments & teams
  const engineering = await prisma.department.upsert({
    where: {
      organizationId_code: { organizationId: org.id, code: 'ENG' },
    },
    update: { name: 'Engineering', managerId: admin.id },
    create: {
      organizationId: org.id,
      name: 'Engineering',
      code: 'ENG',
      description: 'Product engineering',
      managerId: admin.id,
    },
  });

  const salesDept = await prisma.department.upsert({
    where: {
      organizationId_code: { organizationId: org.id, code: 'SALES' },
    },
    update: { name: 'Sales' },
    create: {
      organizationId: org.id,
      name: 'Sales',
      code: 'SALES',
      description: 'Revenue organization',
      managerId: salesRep.id,
    },
  });

  const learningDept = await prisma.department.upsert({
    where: {
      organizationId_code: { organizationId: org.id, code: 'LRN' },
    },
    update: { name: 'Learning & Development' },
    create: {
      organizationId: org.id,
      name: 'Learning & Development',
      code: 'LRN',
      description: 'Corporate learning',
      managerId: instructor.id,
    },
  });

  let platformTeam = await prisma.team.findFirst({
    where: { organizationId: org.id, name: 'Platform' },
  });
  if (!platformTeam) {
    platformTeam = await prisma.team.create({
      data: {
        organizationId: org.id,
        departmentId: engineering.id,
        name: 'Platform',
        description: 'Core platform squad',
        leadId: admin.id,
      },
    });
  }

  await prisma.teamMember.upsert({
    where: {
      teamId_userId: { teamId: platformTeam.id, userId: admin.id },
    },
    update: { role: 'lead' },
    create: { teamId: platformTeam.id, userId: admin.id, role: 'lead' },
  });

  let revenueTeam = await prisma.team.findFirst({
    where: { organizationId: org.id, name: 'Enterprise Sales' },
  });
  if (!revenueTeam) {
    revenueTeam = await prisma.team.create({
      data: {
        organizationId: org.id,
        departmentId: salesDept.id,
        name: 'Enterprise Sales',
        leadId: salesRep.id,
      },
    });
  }

  await prisma.teamMember.upsert({
    where: {
      teamId_userId: { teamId: revenueTeam.id, userId: salesRep.id },
    },
    update: { role: 'lead' },
    create: { teamId: revenueTeam.id, userId: salesRep.id, role: 'lead' },
  });

  // Employees
  const adminEmployee = await prisma.employee.upsert({
    where: { userId: admin.id },
    update: {
      organizationId: org.id,
      departmentId: engineering.id,
      status: 'ACTIVE',
      employeeNumber: 'E-1001',
    },
    create: {
      organizationId: org.id,
      userId: admin.id,
      departmentId: engineering.id,
      employeeNumber: 'E-1001',
      status: 'ACTIVE',
      hireDate: new Date('2022-01-15'),
    },
  });

  await prisma.employee.upsert({
    where: { userId: salesRep.id },
    update: {
      organizationId: org.id,
      departmentId: salesDept.id,
      status: 'ACTIVE',
      employeeNumber: 'E-1002',
    },
    create: {
      organizationId: org.id,
      userId: salesRep.id,
      departmentId: salesDept.id,
      employeeNumber: 'E-1002',
      status: 'ACTIVE',
      hireDate: new Date('2023-03-01'),
      managerId: adminEmployee.id,
    },
  });

  await prisma.employee.upsert({
    where: { userId: instructor.id },
    update: {
      organizationId: org.id,
      departmentId: learningDept.id,
      status: 'ACTIVE',
      employeeNumber: 'E-1003',
    },
    create: {
      organizationId: org.id,
      userId: instructor.id,
      departmentId: learningDept.id,
      employeeNumber: 'E-1003',
      status: 'ACTIVE',
      hireDate: new Date('2023-06-01'),
      managerId: adminEmployee.id,
    },
  });

  // CRM: customers, contacts, leads, pipeline
  const customer = await prisma.customer.upsert({
    where: { id: 'seed_customer_globex' },
    update: {
      name: 'Globex Industries',
      status: 'ACTIVE',
      ownerId: salesRep.id,
    },
    create: {
      id: 'seed_customer_globex',
      organizationId: org.id,
      name: 'Globex Industries',
      legalName: 'Globex Industries Inc.',
      website: 'https://globex.example',
      industry: 'Manufacturing',
      size: '501-1000',
      status: 'ACTIVE',
      ownerId: salesRep.id,
      annualRevenue: new Prisma.Decimal(12500000),
    },
  });

  const contact = await prisma.contact.upsert({
    where: { id: 'seed_contact_globex' },
    update: {},
    create: {
      id: 'seed_contact_globex',
      organizationId: org.id,
      customerId: customer.id,
      firstName: 'Hank',
      lastName: 'Scorpio',
      email: 'hank@globex.example',
      title: 'VP Procurement',
      isPrimary: true,
    },
  });

  await prisma.lead.upsert({
    where: { id: 'seed_lead_initech' },
    update: {},
    create: {
      id: 'seed_lead_initech',
      organizationId: org.id,
      title: 'Initech — Platform Expansion',
      source: 'website',
      status: 'QUALIFIED',
      score: 78,
      ownerId: salesRep.id,
      estimatedValue: new Prisma.Decimal(85000),
    },
  });

  let pipeline = await prisma.pipeline.findFirst({
    where: { organizationId: org.id, isDefault: true },
  });
  if (!pipeline) {
    pipeline = await prisma.pipeline.create({
      data: {
        organizationId: org.id,
        name: 'Default Sales Pipeline',
        description: 'Standard B2B sales stages',
        isDefault: true,
      },
    });
  }

  const stageDefs = [
    { name: 'Qualification', position: 0, probability: 10 },
    { name: 'Discovery', position: 1, probability: 25 },
    { name: 'Proposal', position: 2, probability: 50 },
    { name: 'Negotiation', position: 3, probability: 75 },
    { name: 'Closed Won', position: 4, probability: 100, isWon: true },
    { name: 'Closed Lost', position: 5, probability: 0, isLost: true },
  ] as const;

  const stages = [];
  for (const s of stageDefs) {
    let stage = await prisma.pipelineStage.findFirst({
      where: { pipelineId: pipeline.id, name: s.name },
    });
    if (!stage) {
      stage = await prisma.pipelineStage.create({
        data: {
          organizationId: org.id,
          pipelineId: pipeline.id,
          name: s.name,
          position: s.position,
          probability: s.probability,
          isWon: 'isWon' in s ? s.isWon : false,
          isLost: 'isLost' in s ? s.isLost : false,
        },
      });
    }
    stages.push(stage);
  }

  const proposalStage = stages.find((s) => s.name === 'Proposal')!;

  await prisma.deal.upsert({
    where: { id: 'seed_deal_globex' },
    update: {},
    create: {
      id: 'seed_deal_globex',
      organizationId: org.id,
      customerId: customer.id,
      contactId: contact.id,
      pipelineId: pipeline.id,
      stageId: proposalStage.id,
      name: 'Globex Enterprise OS Rollout',
      status: 'OPEN',
      amount: new Prisma.Decimal(240000),
      currency: 'USD',
      ownerId: salesRep.id,
      expectedClose: new Date('2026-09-30'),
    },
  });

  // Projects
  const project = await prisma.project.upsert({
    where: { id: 'seed_project_platform' },
    update: {},
    create: {
      id: 'seed_project_platform',
      organizationId: org.id,
      name: 'Getero Platform v4',
      code: 'PLT-4',
      description: 'Enterprise OS platform modernization',
      status: 'ACTIVE',
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-12-31'),
      budget: new Prisma.Decimal(500000),
      creatorId: admin.id,
    },
  });

  await prisma.projectMember.upsert({
    where: {
      projectId_userId: { projectId: project.id, userId: admin.id },
    },
    update: { role: 'OWNER' },
    create: { projectId: project.id, userId: admin.id, role: 'OWNER' },
  });

  const columnDefs = [
    { name: 'Backlog', position: 0 },
    { name: 'In Progress', position: 1 },
    { name: 'Review', position: 2 },
    { name: 'Done', position: 3 },
  ];

  const columns = [];
  for (const c of columnDefs) {
    let col = await prisma.kanbanColumn.findFirst({
      where: { projectId: project.id, name: c.name },
    });
    if (!col) {
      col = await prisma.kanbanColumn.create({
        data: {
          organizationId: org.id,
          projectId: project.id,
          name: c.name,
          position: c.position,
        },
      });
    }
    columns.push(col);
  }

  const inProgressCol = columns.find((c) => c.name === 'In Progress')!;

  await prisma.task.upsert({
    where: { id: 'seed_task_schema' },
    update: {},
    create: {
      id: 'seed_task_schema',
      organizationId: org.id,
      projectId: project.id,
      columnId: inProgressCol.id,
      title: 'Finalize multi-tenant Prisma schema',
      description: 'Ship production schema for all enterprise modules',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      estimateHours: new Prisma.Decimal(16),
      position: 0,
    },
  });

  await prisma.taskAssignee.upsert({
    where: {
      taskId_userId: { taskId: 'seed_task_schema', userId: admin.id },
    },
    update: {},
    create: { taskId: 'seed_task_schema', userId: admin.id },
  });

  // LMS courses
  const course = await prisma.course.upsert({
    where: {
      organizationId_slug: {
        organizationId: org.id,
        slug: 'getero-fundamentals',
      },
    },
    update: {
      title: 'Getero Fundamentals',
      status: 'PUBLISHED',
      instructorId: instructor.id,
    },
    create: {
      organizationId: org.id,
      instructorId: instructor.id,
      title: 'Getero Fundamentals',
      slug: 'getero-fundamentals',
      description: 'Introduction to the Getero Enterprise Operating System',
      status: 'PUBLISHED',
      durationHours: new Prisma.Decimal(6),
      publishedAt: new Date(),
    },
  });

  let module = await prisma.courseModule.findFirst({
    where: { courseId: course.id, title: 'Getting Started' },
  });
  if (!module) {
    module = await prisma.courseModule.create({
      data: {
        courseId: course.id,
        title: 'Getting Started',
        description: 'Orientation and navigation',
        position: 0,
      },
    });
  }

  const existingLesson = await prisma.lesson.findFirst({
    where: { moduleId: module.id, title: 'Welcome to Getero' },
  });
  if (!existingLesson) {
    await prisma.lesson.create({
      data: {
        moduleId: module.id,
        title: 'Welcome to Getero',
        content: 'Overview of modules, tenants, and navigation.',
        contentType: 'markdown',
        durationMins: 15,
        position: 0,
        isPublished: true,
      },
    });
  }

  await prisma.enrollment.upsert({
    where: {
      courseId_userId: { courseId: course.id, userId: salesRep.id },
    },
    update: { status: 'ACTIVE' },
    create: {
      organizationId: org.id,
      courseId: course.id,
      userId: salesRep.id,
      status: 'ACTIVE',
    },
  });

  await prisma.trainingEnrollment.upsert({
    where: {
      employeeId_courseId: {
        employeeId: adminEmployee.id,
        courseId: course.id,
      },
    },
    update: { status: 'IN_PROGRESS' },
    create: {
      organizationId: org.id,
      employeeId: adminEmployee.id,
      courseId: course.id,
      status: 'IN_PROGRESS',
    },
  });

  // Tags & activity
  const tag = await prisma.tag.upsert({
    where: {
      organizationId_name: { organizationId: org.id, name: 'enterprise' },
    },
    update: {},
    create: {
      organizationId: org.id,
      name: 'enterprise',
      color: '#0F766E',
    },
  });

  await prisma.taggedEntity.upsert({
    where: {
      tagId_entityType_entityId: {
        tagId: tag.id,
        entityType: 'CUSTOMER',
        entityId: customer.id,
      },
    },
    update: {},
    create: {
      organizationId: org.id,
      tagId: tag.id,
      entityType: 'CUSTOMER',
      entityId: customer.id,
    },
  });

  // ---------------------------------------------------------------------------
  // Billing: plans, subscription, invoice, payment, usage
  // ---------------------------------------------------------------------------
  const planDefs = [
    {
      code: 'starter',
      name: 'Starter',
      interval: 'MONTHLY' as const,
      amountCents: 4900,
      seatLimit: 10,
      features: { crm: true, projects: true, seats: 10 },
    },
    {
      code: 'growth',
      name: 'Growth',
      interval: 'MONTHLY' as const,
      amountCents: 19900,
      seatLimit: 50,
      features: { crm: true, hrm: true, projects: true, lms: true, seats: 50 },
    },
    {
      code: 'enterprise',
      name: 'Enterprise',
      interval: 'YEARLY' as const,
      amountCents: 480000,
      seatLimit: null,
      features: { all: true, sso: true, ai: true, priority_support: true },
    },
  ];

  const plans = await Promise.all(
    planDefs.map((p) =>
      prisma.plan.upsert({
        where: { code: p.code },
        update: {
          name: p.name,
          interval: p.interval,
          amountCents: p.amountCents,
          seatLimit: p.seatLimit ?? undefined,
          features: p.features,
        },
        create: {
          code: p.code,
          name: p.name,
          interval: p.interval,
          amountCents: p.amountCents,
          seatLimit: p.seatLimit ?? undefined,
          features: p.features,
        },
      }),
    ),
  );
  const enterprisePlan = plans.find((p) => p.code === 'enterprise')!;

  const now = new Date();
  const periodEnd = new Date(now.getTime());
  periodEnd.setFullYear(periodEnd.getFullYear() + 1);

  const existingSub = await prisma.subscription.findFirst({
    where: { organizationId: org.id },
  });
  const subscription =
    existingSub ??
    (await prisma.subscription.create({
      data: {
        organizationId: org.id,
        planId: enterprisePlan.id,
        status: 'ACTIVE',
        quantity: 120,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
    }));

  const existingInvoice = await prisma.invoice.findUnique({
    where: { number: 'INV-2026-0001' },
  });
  if (!existingInvoice) {
    const subtotal = enterprisePlan.amountCents;
    const tax = Math.round(subtotal * 0.08);
    const invoice = await prisma.invoice.create({
      data: {
        organizationId: org.id,
        subscriptionId: subscription.id,
        number: 'INV-2026-0001',
        status: 'PAID',
        currency: 'USD',
        subtotalCents: subtotal,
        taxCents: tax,
        totalCents: subtotal + tax,
        amountPaidCents: subtotal + tax,
        issuedAt: now,
        paidAt: now,
        lineItems: {
          create: [
            {
              description: 'Enterprise plan (annual, 120 seats)',
              quantity: 1,
              unitCents: subtotal,
              amountCents: subtotal,
            },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        organizationId: org.id,
        invoiceId: invoice.id,
        amountCents: invoice.totalCents,
        currency: 'USD',
        status: 'SUCCEEDED',
        method: 'CARD',
        processedAt: now,
      },
    });
  }

  await prisma.usageRecord.create({
    data: {
      organizationId: org.id,
      subscriptionId: subscription.id,
      metric: 'active_users',
      quantity: 87,
      recordedAt: now,
    },
  });

  // ---------------------------------------------------------------------------
  // Calendar: a couple of demo events with the admin as organizer/attendee
  // ---------------------------------------------------------------------------
  const eventStart = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  eventStart.setHours(10, 0, 0, 0);
  const eventEnd = new Date(eventStart.getTime() + 60 * 60 * 1000);

  const existingEvent = await prisma.calendarEvent.findFirst({
    where: { organizationId: org.id, title: 'Quarterly Business Review' },
  });
  if (!existingEvent) {
    await prisma.calendarEvent.create({
      data: {
        organizationId: org.id,
        organizerId: admin.id,
        title: 'Quarterly Business Review',
        description: 'Review Q results across CRM, HR, and delivery.',
        location: 'Boardroom A / Zoom',
        startAt: eventStart,
        endAt: eventEnd,
        status: 'CONFIRMED',
        visibility: 'PRIVATE',
        attendees: {
          create: [{ userId: admin.id, status: 'ACCEPTED' }],
        },
      },
    });
  }

  await prisma.activityEvent.create({
    data: {
      organizationId: org.id,
      userId: admin.id,
      type: 'seed.completed',
      title: 'Demo environment seeded',
      description: 'Acme Corp demo data loaded successfully',
      entityType: 'Organization',
      entityId: org.id,
    },
  });

  // ---------------------------------------------------------------------------
  // Additional CRM: second customer, opportunity, deal activities, notes
  // ---------------------------------------------------------------------------
  const customerInitech = await prisma.customer.upsert({
    where: { id: 'seed_customer_initech' },
    update: { status: 'PROSPECT', ownerId: salesRep.id },
    create: {
      id: 'seed_customer_initech',
      organizationId: org.id,
      name: 'Initech',
      legalName: 'Initech LLC',
      website: 'https://initech.example',
      industry: 'Technology',
      size: '51-200',
      status: 'PROSPECT',
      ownerId: salesRep.id,
      annualRevenue: new Prisma.Decimal(4200000),
    },
  });

  const contactInitech = await prisma.contact.upsert({
    where: { id: 'seed_contact_initech' },
    update: {},
    create: {
      id: 'seed_contact_initech',
      organizationId: org.id,
      customerId: customerInitech.id,
      firstName: 'Peter',
      lastName: 'Gibbons',
      email: 'peter@initech.example',
      title: 'Director of IT',
      isPrimary: true,
    },
  });

  const discoveryStage = stages.find((s) => s.name === 'Discovery')!;

  await prisma.deal.upsert({
    where: { id: 'seed_deal_initech' },
    update: {},
    create: {
      id: 'seed_deal_initech',
      organizationId: org.id,
      customerId: customerInitech.id,
      contactId: contactInitech.id,
      pipelineId: pipeline.id,
      stageId: discoveryStage.id,
      name: 'Initech — HR & LMS Bundle',
      status: 'OPEN',
      amount: new Prisma.Decimal(85000),
      currency: 'USD',
      ownerId: salesRep.id,
      expectedClose: new Date('2026-11-15'),
    },
  });

  await prisma.dealActivity.upsert({
    where: { id: 'seed_activity_globex_call' },
    update: {},
    create: {
      id: 'seed_activity_globex_call',
      organizationId: org.id,
      dealId: 'seed_deal_globex',
      authorId: salesRep.id,
      type: 'CALL',
      subject: 'Discovery call with procurement',
      body: 'Discussed rollout timeline and integration requirements.',
      occurredAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.customerNote.upsert({
    where: { id: 'seed_note_globex' },
    update: {},
    create: {
      id: 'seed_note_globex',
      organizationId: org.id,
      customerId: customer.id,
      authorId: salesRep.id,
      title: 'Expansion opportunity',
      body: 'Globex interested in adding LMS seats for manufacturing floor supervisors.',
    },
  });

  // ---------------------------------------------------------------------------
  // HRM: leave requests, balances, performance review, goals
  // ---------------------------------------------------------------------------
  const salesEmployee = await prisma.employee.findUnique({
    where: { userId: salesRep.id },
  });

  if (salesEmployee) {
    await prisma.leaveBalance.upsert({
      where: {
        employeeId_type_year: {
          employeeId: salesEmployee.id,
          type: 'ANNUAL',
          year: 2026,
        },
      },
      update: { entitled: new Prisma.Decimal(20), used: new Prisma.Decimal(3) },
      create: {
        organizationId: org.id,
        employeeId: salesEmployee.id,
        type: 'ANNUAL',
        year: 2026,
        entitled: new Prisma.Decimal(20),
        used: new Prisma.Decimal(3),
        pending: new Prisma.Decimal(0),
      },
    });

    await prisma.leaveRequest.upsert({
      where: { id: 'seed_leave_sam_annual' },
      update: { status: 'APPROVED', approverId: admin.id },
      create: {
        id: 'seed_leave_sam_annual',
        organizationId: org.id,
        employeeId: salesEmployee.id,
        type: 'ANNUAL',
        status: 'APPROVED',
        startDate: new Date('2026-08-04'),
        endDate: new Date('2026-08-08'),
        days: new Prisma.Decimal(5),
        reason: 'Family vacation',
        approverId: admin.id,
        decidedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.employeeGoal.upsert({
      where: { id: 'seed_goal_sam_pipeline' },
      update: { progress: 65, status: 'IN_PROGRESS' },
      create: {
        id: 'seed_goal_sam_pipeline',
        organizationId: org.id,
        employeeId: salesEmployee.id,
        title: 'Close $500K in new ARR',
        description: 'Enterprise pipeline target for H2 2026',
        status: 'IN_PROGRESS',
        progress: 65,
        dueDate: new Date('2026-12-31'),
      },
    });
  }

  await prisma.performanceReview.upsert({
    where: { id: 'seed_review_admin_h1' },
    update: { status: 'COMPLETED', overallRating: new Prisma.Decimal(4.5) },
    create: {
      id: 'seed_review_admin_h1',
      organizationId: org.id,
      employeeId: adminEmployee.id,
      reviewerId: admin.id,
      periodStart: new Date('2026-01-01'),
      periodEnd: new Date('2026-06-30'),
      status: 'COMPLETED',
      overallRating: new Prisma.Decimal(4.5),
      summary: 'Strong leadership across platform delivery and cross-functional alignment.',
      goals: [{ title: 'Ship v4 platform', completed: true }],
    },
  });

  const skillTypeScript = await prisma.skill.upsert({
    where: {
      organizationId_name: { organizationId: org.id, name: 'TypeScript' },
    },
    update: {},
    create: {
      organizationId: org.id,
      name: 'TypeScript',
      category: 'Engineering',
      description: 'Type-safe application development',
    },
  });

  await prisma.employeeSkill.upsert({
    where: {
      employeeId_skillId: {
        employeeId: adminEmployee.id,
        skillId: skillTypeScript.id,
      },
    },
    update: { level: 'EXPERT' },
    create: {
      employeeId: adminEmployee.id,
      skillId: skillTypeScript.id,
      level: 'EXPERT',
      yearsExp: new Prisma.Decimal(6),
    },
  });

  // ---------------------------------------------------------------------------
  // Projects: sprint, milestones, extra tasks, time entries
  // ---------------------------------------------------------------------------
  const sprint = await prisma.sprint.upsert({
    where: { id: 'seed_sprint_plt4_q3' },
    update: { status: 'ACTIVE' },
    create: {
      id: 'seed_sprint_plt4_q3',
      organizationId: org.id,
      projectId: project.id,
      name: 'Sprint 12 — Q3 Delivery',
      goal: 'Ship shared packages and documentation expansion',
      status: 'ACTIVE',
      startDate: new Date('2026-07-01'),
      endDate: new Date('2026-07-21'),
    },
  });

  await prisma.milestone.upsert({
    where: { id: 'seed_milestone_schema_frozen' },
    update: { status: 'COMPLETED', completedAt: new Date('2026-06-15') },
    create: {
      id: 'seed_milestone_schema_frozen',
      organizationId: org.id,
      projectId: project.id,
      name: 'Schema freeze',
      description: 'Production Prisma schema signed off',
      status: 'COMPLETED',
      dueDate: new Date('2026-06-15'),
      completedAt: new Date('2026-06-15'),
    },
  });

  const backlogCol = columns.find((c) => c.name === 'Backlog')!;

  await prisma.task.upsert({
    where: { id: 'seed_task_docs' },
    update: { sprintId: sprint.id },
    create: {
      id: 'seed_task_docs',
      organizationId: org.id,
      projectId: project.id,
      columnId: backlogCol.id,
      sprintId: sprint.id,
      title: 'Expand architecture and module documentation',
      description: 'Author overview, AI service, and module guides',
      status: 'TODO',
      priority: 'MEDIUM',
      estimateHours: new Prisma.Decimal(8),
      position: 1,
    },
  });

  await prisma.task.upsert({
    where: { id: 'seed_task_shared_pkg' },
    update: { status: 'IN_REVIEW', columnId: columns.find((c) => c.name === 'Review')!.id },
    create: {
      id: 'seed_task_shared_pkg',
      organizationId: org.id,
      projectId: project.id,
      columnId: columns.find((c) => c.name === 'Review')!.id,
      sprintId: sprint.id,
      title: 'Add shared events, validators, and error codes',
      status: 'IN_REVIEW',
      priority: 'HIGH',
      estimateHours: new Prisma.Decimal(12),
      position: 0,
    },
  });

  await prisma.timeEntry.upsert({
    where: { id: 'seed_time_admin_schema' },
    update: {},
    create: {
      id: 'seed_time_admin_schema',
      organizationId: org.id,
      projectId: project.id,
      taskId: 'seed_task_schema',
      userId: admin.id,
      date: new Date('2026-07-18'),
      hours: new Prisma.Decimal(6),
      description: 'Schema review and seed data alignment',
      billable: false,
    },
  });

  // ---------------------------------------------------------------------------
  // LMS: second course, assignment, notification samples
  // ---------------------------------------------------------------------------
  const advancedCourse = await prisma.course.upsert({
    where: {
      organizationId_slug: {
        organizationId: org.id,
        slug: 'enterprise-ai-workflows',
      },
    },
    update: { status: 'PUBLISHED' },
    create: {
      organizationId: org.id,
      instructorId: instructor.id,
      title: 'Enterprise AI Workflows',
      slug: 'enterprise-ai-workflows',
      description: 'Design RAG pipelines, agents, and governance for enterprise AI',
      status: 'PUBLISHED',
      durationHours: new Prisma.Decimal(10),
      publishedAt: new Date('2026-05-01'),
    },
  });

  let aiModule = await prisma.courseModule.findFirst({
    where: { courseId: advancedCourse.id, title: 'RAG Fundamentals' },
  });
  if (!aiModule) {
    aiModule = await prisma.courseModule.create({
      data: {
        courseId: advancedCourse.id,
        title: 'RAG Fundamentals',
        description: 'Chunking, embeddings, and retrieval strategies',
        position: 0,
      },
    });
  }

  await prisma.assignment.upsert({
    where: { id: 'seed_assignment_rag_design' },
    update: {},
    create: {
      id: 'seed_assignment_rag_design',
      organizationId: org.id,
      courseId: advancedCourse.id,
      title: 'Design a tenant-scoped RAG pipeline',
      description: 'Document chunking strategy, vector store choice, and access controls.',
      status: 'PUBLISHED',
      dueAt: new Date('2026-09-01'),
      maxScore: new Prisma.Decimal(100),
    },
  });

  await prisma.notification.create({
    data: {
      organizationId: org.id,
      userId: salesRep.id,
      channel: 'IN_APP',
      status: 'SENT',
      title: 'Leave request approved',
      body: 'Your annual leave for Aug 4–8 has been approved.',
      link: '/hrm/leave',
      sentAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.notification.create({
    data: {
      organizationId: org.id,
      userId: admin.id,
      channel: 'IN_APP',
      status: 'PENDING',
      title: 'Deal stage changed',
      body: 'Globex Enterprise OS Rollout moved to Proposal.',
      link: '/crm/deals/seed_deal_globex',
      metadata: { dealId: 'seed_deal_globex', stage: 'Proposal' },
    },
  });

  await prisma.auditLog.create({
    data: {
      organizationId: org.id,
      userId: admin.id,
      action: 'seed.run',
      entityType: 'Organization',
      entityId: org.id,
      metadata: { source: 'prisma/seed.ts' },
    },
  });

  console.log('Seed complete.');
  console.log(`  Organization : ${org.name} (${org.slug})`);
  console.log(`  Admin        : admin@getero.local / ChangeMe!Admin1`);
  console.log(`  Roles        : ${roles.map((r) => r.slug).join(', ')}`);
  console.log(`  Permissions  : ${permissionRecords.length}`);
  console.log(`  Plans        : ${plans.map((p) => p.code).join(', ')}`);
  console.log(`  Subscription : ${subscription.status} (${subscription.quantity} seats)`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
