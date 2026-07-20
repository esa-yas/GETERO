import type { PrismaClient } from '../../lib/prisma.js';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type {
  createAttendanceSchema, createEmployeeSchema, createLeaveSchema,
  createReviewSchema, createSkillSchema, listSchema, updateEmployeeSchema,
} from './schemas.js';

export class HrmService {
  constructor(private readonly prisma: PrismaClient) {}

  async listEmployees(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.status ? { status: query.status as never } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.employee.findMany({
        where, skip, take, orderBy: { createdAt: query.sortOrder },
        include: { user: { include: { profile: true } }, department: true },
      }),
      this.prisma.employee.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createEmployee(organizationId: string, input: z.infer<typeof createEmployeeSchema>) {
    return this.prisma.employee.create({
      data: {
        organizationId,
        userId: input.userId,
        departmentId: input.departmentId,
        employeeNumber: input.employeeNumber,
        status: input.status,
        hireDate: input.hireDate ? new Date(input.hireDate) : undefined,
        managerId: input.managerId,
      },
      include: { user: { include: { profile: true } } },
    });
  }

  async getEmployee(organizationId: string, id: string) {
    const row = await this.prisma.employee.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        user: { include: { profile: true } },
        department: true,
        contracts: true,
        skills: { include: { skill: true } },
      },
    });
    if (!row) throw AppError.notFound('Employee not found');
    return row;
  }

  async updateEmployee(organizationId: string, id: string, input: z.infer<typeof updateEmployeeSchema>) {
    await this.getEmployee(organizationId, id);
    const { hireDate, ...rest } = input;
    return this.prisma.employee.update({
      where: { id },
      data: { ...rest, ...(hireDate ? { hireDate: new Date(hireDate) } : {}) },
    });
  }

  async deleteEmployee(organizationId: string, id: string) {
    await this.getEmployee(organizationId, id);
    await this.prisma.employee.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listAttendance(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = { organizationId };
    const [data, total] = await Promise.all([
      this.prisma.attendanceRecord.findMany({ where, skip, take, orderBy: { date: 'desc' } }),
      this.prisma.attendanceRecord.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createAttendance(organizationId: string, input: z.infer<typeof createAttendanceSchema>) {
    return this.prisma.attendanceRecord.create({
      data: {
        organizationId,
        employeeId: input.employeeId,
        date: new Date(input.date),
        status: input.status,
        checkInAt: input.checkInAt ? new Date(input.checkInAt) : undefined,
        checkOutAt: input.checkOutAt ? new Date(input.checkOutAt) : undefined,
        notes: input.notes,
      },
    });
  }

  async listLeave(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = { organizationId, ...(query.status ? { status: query.status as never } : {}) };
    const [data, total] = await Promise.all([
      this.prisma.leaveRequest.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.leaveRequest.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createLeave(organizationId: string, input: z.infer<typeof createLeaveSchema>) {
    return this.prisma.leaveRequest.create({
      data: {
        organizationId,
        employeeId: input.employeeId,
        type: input.type,
        startDate: new Date(input.startDate),
        endDate: new Date(input.endDate),
        days: input.days,
        reason: input.reason,
        status: 'PENDING',
      },
    });
  }

  async listReviews(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = { organizationId, deletedAt: null as Date | null };
    const [data, total] = await Promise.all([
      this.prisma.performanceReview.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.performanceReview.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createReview(organizationId: string, input: z.infer<typeof createReviewSchema>) {
    return this.prisma.performanceReview.create({
      data: {
        organizationId,
        employeeId: input.employeeId,
        reviewerId: input.reviewerId,
        periodStart: new Date(input.periodStart),
        periodEnd: new Date(input.periodEnd),
        overallRating: input.rating,
        summary: input.summary,
        status: 'DRAFT',
      },
    });
  }

  async listSkills(organizationId: string) {
    return this.prisma.skill.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { name: 'asc' },
    });
  }

  async createSkill(organizationId: string, input: z.infer<typeof createSkillSchema>) {
    return this.prisma.skill.create({ data: { organizationId, ...input } });
  }
}
