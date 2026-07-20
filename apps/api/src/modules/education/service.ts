import type { PrismaClient } from '../../lib/prisma.js';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type {
  createAssignmentSchema, createCourseSchema, createEnrollmentSchema,
  createExamSchema, createLessonSchema, listSchema, updateCourseSchema,
} from './schemas.js';

export class EducationService {
  constructor(private readonly prisma: PrismaClient) {}

  async listCourses(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.status ? { status: query.status as never } : {}),
      ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.course.findMany({
        where, skip, take, orderBy: { createdAt: query.sortOrder },
        include: { modules: { include: { lessons: true } } },
      }),
      this.prisma.course.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createCourse(organizationId: string, instructorId: string, input: z.infer<typeof createCourseSchema>) {
    return this.prisma.course.create({
      data: { organizationId, instructorId, ...input },
    });
  }

  async getCourse(organizationId: string, id: string) {
    const row = await this.prisma.course.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        modules: { include: { lessons: { orderBy: { position: 'asc' } } }, orderBy: { position: 'asc' } },
        enrollments: true,
      },
    });
    if (!row) throw AppError.notFound('Course not found');
    return row;
  }

  async updateCourse(organizationId: string, id: string, input: z.infer<typeof updateCourseSchema>) {
    await this.getCourse(organizationId, id);
    return this.prisma.course.update({ where: { id }, data: input });
  }

  async deleteCourse(organizationId: string, id: string) {
    await this.getCourse(organizationId, id);
    await this.prisma.course.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async createLesson(input: z.infer<typeof createLessonSchema>) {
    return this.prisma.lesson.create({
      data: {
        moduleId: input.moduleId,
        title: input.title,
        content: input.content,
        contentType: input.contentType,
        videoUrl: input.videoUrl,
        durationMins: input.durationMins,
        position: input.position ?? 0,
        isPublished: input.isPublished ?? false,
      },
    });
  }

  async listEnrollments(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      ...(query.courseId ? { courseId: query.courseId } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.enrollment.findMany({ where, skip, take, orderBy: { enrolledAt: 'desc' } }),
      this.prisma.enrollment.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createEnrollment(organizationId: string, input: z.infer<typeof createEnrollmentSchema>) {
    return this.prisma.enrollment.create({
      data: { organizationId, courseId: input.courseId, userId: input.userId, status: 'ACTIVE' },
    });
  }

  async listAssignments(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.courseId ? { courseId: query.courseId } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.assignment.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.assignment.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createAssignment(organizationId: string, input: z.infer<typeof createAssignmentSchema>) {
    return this.prisma.assignment.create({
      data: {
        organizationId,
        courseId: input.courseId,
        title: input.title,
        description: input.description,
        dueAt: input.dueAt ? new Date(input.dueAt) : undefined,
        maxScore: input.maxScore,
        status: 'DRAFT',
      },
    });
  }

  async listExams(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.courseId ? { courseId: query.courseId } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.exam.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.exam.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createExam(organizationId: string, input: z.infer<typeof createExamSchema>) {
    return this.prisma.exam.create({
      data: {
        organizationId,
        courseId: input.courseId,
        title: input.title,
        description: input.description,
        durationMins: input.durationMins,
        passingScore: input.passingScore,
        status: 'DRAFT',
      },
    });
  }

  async listCertificates(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = { organizationId };
    const [data, total] = await Promise.all([
      this.prisma.certificate.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      this.prisma.certificate.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }
}
