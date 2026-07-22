import type { PrismaClient, Prisma } from '@getero/database';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type {
  createAttendanceSchema,
  createEmployeeSchema,
  createLeaveSchema,
  createReviewSchema,
  createSkillSchema,
  listSchema,
  updateAttendanceSchema,
  updateEmployeeSchema,
  updateLeaveSchema,
  updateReviewSchema,
  updateSkillSchema,
} from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  return value as Prisma.InputJsonValue;
}

export class HrmService {
  constructor(private readonly prisma: PrismaClient) {}

  async listEmployees(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.status ? { status: query.status as never } : {}),
      ...(query.search
        ? {
            OR: [
              { employeeNumber: { contains: query.search, mode: 'insensitive' as const } },
              { user: { email: { contains: query.search, mode: 'insensitive' as const } } },
            ],
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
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

  async updateEmployee(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateEmployeeSchema>,
  ) {
    await this.getEmployee(organizationId, id);
    const { hireDate, terminationDate, ...rest } = input;
    return this.prisma.employee.update({
      where: { id },
      data: {
        ...rest,
        ...(hireDate ? { hireDate: new Date(hireDate) } : {}),
        ...(terminationDate === null
          ? { terminationDate: null }
          : terminationDate
            ? { terminationDate: new Date(terminationDate) }
            : {}),
      },
    });
  }

  async deleteEmployee(organizationId: string, id: string) {
    await this.getEmployee(organizationId, id);
    await this.prisma.employee.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listAttendance(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      ...(query.status ? { status: query.status as never } : {}),
    };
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

  async getAttendance(organizationId: string, id: string) {
    const row = await this.prisma.attendanceRecord.findFirst({ where: { id, organizationId } });
    if (!row) throw AppError.notFound('Attendance record not found');
    return row;
  }

  async updateAttendance(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateAttendanceSchema>,
  ) {
    await this.getAttendance(organizationId, id);
    const { date, checkInAt, checkOutAt, ...rest } = input;
    return this.prisma.attendanceRecord.update({
      where: { id },
      data: {
        ...rest,
        ...(date ? { date: new Date(date) } : {}),
        ...(checkInAt ? { checkInAt: new Date(checkInAt) } : {}),
        ...(checkOutAt ? { checkOutAt: new Date(checkOutAt) } : {}),
      },
    });
  }

  async deleteAttendance(organizationId: string, id: string) {
    await this.getAttendance(organizationId, id);
    await this.prisma.attendanceRecord.delete({ where: { id } });
    return { success: true };
  }

  async listLeave(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      ...(query.status ? { status: query.status as never } : {}),
    };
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

  async getLeave(organizationId: string, id: string) {
    const row = await this.prisma.leaveRequest.findFirst({ where: { id, organizationId } });
    if (!row) throw AppError.notFound('Leave request not found');
    return row;
  }

  async updateLeave(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateLeaveSchema>,
    approverId?: string,
  ) {
    await this.getLeave(organizationId, id);
    const { startDate, endDate, status, ...rest } = input;
    return this.prisma.leaveRequest.update({
      where: { id },
      data: {
        ...rest,
        ...(startDate ? { startDate: new Date(startDate) } : {}),
        ...(endDate ? { endDate: new Date(endDate) } : {}),
        ...(status
          ? {
              status,
              ...(status === 'APPROVED' || status === 'REJECTED'
                ? { approverId, decidedAt: new Date() }
                : {}),
            }
          : {}),
      },
    });
  }

  async deleteLeave(organizationId: string, id: string) {
    await this.getLeave(organizationId, id);
    await this.prisma.leaveRequest.delete({ where: { id } });
    return { success: true };
  }

  async listReviews(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.status ? { status: query.status as never } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.performanceReview.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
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
        status: input.status,
        overallRating: input.overallRating,
        summary: input.summary,
        goals: asJson(input.goals ?? []),
      },
    });
  }

  async getReview(organizationId: string, id: string) {
    const row = await this.prisma.performanceReview.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!row) throw AppError.notFound('Review not found');
    return row;
  }

  async updateReview(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateReviewSchema>,
  ) {
    await this.getReview(organizationId, id);
    const data: Prisma.PerformanceReviewUncheckedUpdateInput = {
      ...(input.reviewerId !== undefined ? { reviewerId: input.reviewerId } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.overallRating !== undefined ? { overallRating: input.overallRating } : {}),
      ...(input.summary !== undefined ? { summary: input.summary } : {}),
      ...(input.periodStart ? { periodStart: new Date(input.periodStart) } : {}),
      ...(input.periodEnd ? { periodEnd: new Date(input.periodEnd) } : {}),
      ...(input.goals !== undefined ? { goals: asJson(input.goals) } : {}),
    };
    return this.prisma.performanceReview.update({ where: { id }, data });
  }

  async deleteReview(organizationId: string, id: string) {
    await this.getReview(organizationId, id);
    await this.prisma.performanceReview.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { success: true };
  }

  async listSkills(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.search
        ? { name: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.skill.findMany({ where, skip, take, orderBy: { name: 'asc' } }),
      this.prisma.skill.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createSkill(organizationId: string, input: z.infer<typeof createSkillSchema>) {
    return this.prisma.skill.create({ data: { organizationId, ...input } });
  }

  async getSkill(organizationId: string, id: string) {
    const row = await this.prisma.skill.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!row) throw AppError.notFound('Skill not found');
    return row;
  }

  async updateSkill(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateSkillSchema>,
  ) {
    await this.getSkill(organizationId, id);
    return this.prisma.skill.update({ where: { id }, data: input });
  }

  async deleteSkill(organizationId: string, id: string) {
    await this.getSkill(organizationId, id);
    await this.prisma.skill.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }
}
