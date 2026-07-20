import type { PrismaClient } from '../../lib/prisma.js';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type {
  createMilestoneSchema,
  createProjectSchema,
  createSprintSchema,
  createTaskSchema,
  createTimeEntrySchema,
  listSchema,
  updateMilestoneSchema,
  updateProjectSchema,
  updateSprintSchema,
  updateTaskSchema,
  updateTimeEntrySchema,
} from './schemas.js';

export class ProjectsService {
  constructor(private readonly prisma: PrismaClient) {}

  async listProjects(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.status ? { status: query.status as never } : {}),
      ...(query.search
        ? { name: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.project.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.project.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createProject(
    organizationId: string,
    userId: string,
    input: z.infer<typeof createProjectSchema>,
  ) {
    return this.prisma.project.create({
      data: {
        organizationId,
        creatorId: userId,
        name: input.name,
        code: input.code,
        description: input.description,
        status: input.status,
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        endDate: input.endDate ? new Date(input.endDate) : undefined,
        budget: input.budget,
        currency: input.currency,
        members: { create: { userId, role: 'OWNER' } },
      },
    });
  }

  async getProject(organizationId: string, id: string) {
    const row = await this.prisma.project.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { members: true, milestones: true, sprints: true },
    });
    if (!row) throw AppError.notFound('Project not found');
    return row;
  }

  async updateProject(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateProjectSchema>,
  ) {
    await this.getProject(organizationId, id);
    const { startDate, endDate, ...rest } = input;
    return this.prisma.project.update({
      where: { id },
      data: {
        ...rest,
        ...(startDate ? { startDate: new Date(startDate) } : {}),
        ...(endDate ? { endDate: new Date(endDate) } : {}),
      },
    });
  }

  async deleteProject(organizationId: string, id: string) {
    await this.getProject(organizationId, id);
    await this.prisma.project.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listTasks(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.projectId ? { projectId: query.projectId } : {}),
      ...(query.status ? { status: query.status as never } : {}),
      ...(query.search
        ? { title: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
        include: { assignees: true },
      }),
      this.prisma.task.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createTask(organizationId: string, input: z.infer<typeof createTaskSchema>) {
    const { assigneeIds, dueDate, ...rest } = input;
    return this.prisma.task.create({
      data: {
        organizationId,
        ...rest,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        ...(assigneeIds?.length
          ? { assignees: { create: assigneeIds.map((userId) => ({ userId })) } }
          : {}),
      },
      include: { assignees: true },
    });
  }

  async getTask(organizationId: string, id: string) {
    const row = await this.prisma.task.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { assignees: true, comments: true },
    });
    if (!row) throw AppError.notFound('Task not found');
    return row;
  }

  async updateTask(organizationId: string, id: string, input: z.infer<typeof updateTaskSchema>) {
    await this.getTask(organizationId, id);
    const { assigneeIds, dueDate, ...rest } = input;
    return this.prisma.$transaction(async (tx) => {
      if (assigneeIds) {
        await tx.taskAssignee.deleteMany({ where: { taskId: id } });
        if (assigneeIds.length) {
          await tx.taskAssignee.createMany({
            data: assigneeIds.map((userId) => ({ taskId: id, userId })),
          });
        }
      }
      return tx.task.update({
        where: { id },
        data: {
          ...rest,
          ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
          ...(rest.status === 'DONE' ? { completedAt: new Date() } : {}),
        },
        include: { assignees: true },
      });
    });
  }

  async deleteTask(organizationId: string, id: string) {
    await this.getTask(organizationId, id);
    await this.prisma.task.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listSprints(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      ...(query.projectId ? { projectId: query.projectId } : {}),
      ...(query.status ? { status: query.status as never } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.sprint.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.sprint.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createSprint(organizationId: string, input: z.infer<typeof createSprintSchema>) {
    return this.prisma.sprint.create({
      data: {
        organizationId,
        projectId: input.projectId,
        name: input.name,
        goal: input.goal,
        status: input.status,
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        endDate: input.endDate ? new Date(input.endDate) : undefined,
      },
    });
  }

  async getSprint(organizationId: string, id: string) {
    const row = await this.prisma.sprint.findFirst({ where: { id, organizationId } });
    if (!row) throw AppError.notFound('Sprint not found');
    return row;
  }

  async updateSprint(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateSprintSchema>,
  ) {
    await this.getSprint(organizationId, id);
    const { startDate, endDate, ...rest } = input;
    return this.prisma.sprint.update({
      where: { id },
      data: {
        ...rest,
        ...(startDate ? { startDate: new Date(startDate) } : {}),
        ...(endDate ? { endDate: new Date(endDate) } : {}),
      },
    });
  }

  async deleteSprint(organizationId: string, id: string) {
    await this.getSprint(organizationId, id);
    await this.prisma.sprint.delete({ where: { id } });
    return { success: true };
  }

  async listMilestones(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      ...(query.projectId ? { projectId: query.projectId } : {}),
      ...(query.status ? { status: query.status as never } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.milestone.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.milestone.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createMilestone(organizationId: string, input: z.infer<typeof createMilestoneSchema>) {
    return this.prisma.milestone.create({
      data: {
        organizationId,
        projectId: input.projectId,
        name: input.name,
        description: input.description,
        status: input.status,
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      },
    });
  }

  async getMilestone(organizationId: string, id: string) {
    const row = await this.prisma.milestone.findFirst({ where: { id, organizationId } });
    if (!row) throw AppError.notFound('Milestone not found');
    return row;
  }

  async updateMilestone(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateMilestoneSchema>,
  ) {
    await this.getMilestone(organizationId, id);
    const { dueDate, ...rest } = input;
    return this.prisma.milestone.update({
      where: { id },
      data: {
        ...rest,
        ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
        ...(rest.status === 'COMPLETED' ? { completedAt: new Date() } : {}),
      },
    });
  }

  async deleteMilestone(organizationId: string, id: string) {
    await this.getMilestone(organizationId, id);
    await this.prisma.milestone.delete({ where: { id } });
    return { success: true };
  }

  async listTimeEntries(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.projectId ? { projectId: query.projectId } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.timeEntry.findMany({ where, skip, take, orderBy: { date: 'desc' } }),
      this.prisma.timeEntry.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createTimeEntry(
    organizationId: string,
    userId: string,
    input: z.infer<typeof createTimeEntrySchema>,
  ) {
    return this.prisma.timeEntry.create({
      data: {
        organizationId,
        userId,
        projectId: input.projectId,
        taskId: input.taskId,
        hours: input.hours,
        date: new Date(input.date),
        description: input.description,
        billable: input.billable,
      },
    });
  }

  async getTimeEntry(organizationId: string, id: string) {
    const row = await this.prisma.timeEntry.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!row) throw AppError.notFound('Time entry not found');
    return row;
  }

  async updateTimeEntry(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateTimeEntrySchema>,
  ) {
    await this.getTimeEntry(organizationId, id);
    const { date, ...rest } = input;
    return this.prisma.timeEntry.update({
      where: { id },
      data: {
        ...rest,
        ...(date ? { date: new Date(date) } : {}),
      },
    });
  }

  async deleteTimeEntry(organizationId: string, id: string) {
    await this.getTimeEntry(organizationId, id);
    await this.prisma.timeEntry.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }
}
