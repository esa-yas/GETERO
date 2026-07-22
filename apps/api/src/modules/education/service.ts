import type { PrismaClient } from '../../lib/prisma.js';
import { AppError } from '../../utils/errors.js';
import { generateToken, slugify } from '../../utils/crypto.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type {
  createAssignmentSchema,
  createCertificateSchema,
  createCourseSchema,
  createEnrollmentSchema,
  createExamSchema,
  createLessonSchema,
  listSchema,
  updateAssignmentSchema,
  updateCertificateSchema,
  updateCourseSchema,
  updateEnrollmentSchema,
  updateExamSchema,
  updateLessonSchema,
} from './schemas.js';

export class EducationService {
  constructor(private readonly prisma: PrismaClient) {}

  async listCourses(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.status ? { status: query.status as never } : {}),
      ...(query.search
        ? { title: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
        include: { modules: { include: { lessons: true } } },
      }),
      this.prisma.course.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createCourse(
    organizationId: string,
    userId: string,
    input: z.infer<typeof createCourseSchema>,
  ) {
    return this.prisma.course.create({
      data: {
        organizationId,
        instructorId: input.instructorId ?? userId,
        title: input.title,
        slug: input.slug ?? slugify(input.title),
        description: input.description,
        status: input.status,
        thumbnailUrl: input.thumbnailUrl || null,
        durationHours: input.durationHours,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : undefined,
      },
    });
  }

  async getCourse(organizationId: string, id: string) {
    const row = await this.prisma.course.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        modules: {
          include: { lessons: { orderBy: { position: 'asc' } } },
          orderBy: { position: 'asc' },
        },
        enrollments: true,
      },
    });
    if (!row) throw AppError.notFound('Course not found');
    return row;
  }

  async updateCourse(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateCourseSchema>,
  ) {
    await this.getCourse(organizationId, id);
    return this.prisma.course.update({
      where: { id },
      data: {
        ...input,
        thumbnailUrl: input.thumbnailUrl === '' ? null : input.thumbnailUrl,
        ...(input.status === 'PUBLISHED' ? { publishedAt: new Date() } : {}),
      },
    });
  }

  async deleteCourse(organizationId: string, id: string) {
    await this.getCourse(organizationId, id);
    await this.prisma.course.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listLessons(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      deletedAt: null as Date | null,
      module: {
        course: {
          organizationId,
          deletedAt: null as Date | null,
          ...(query.courseId ? { id: query.courseId } : {}),
        },
      },
      ...(query.search
        ? { title: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.lesson.findMany({ where, skip, take, orderBy: { position: 'asc' } }),
      this.prisma.lesson.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createLesson(organizationId: string, input: z.infer<typeof createLessonSchema>) {
    const module = await this.prisma.courseModule.findFirst({
      where: { id: input.moduleId, course: { organizationId, deletedAt: null } },
    });
    if (!module) throw AppError.notFound('Course module not found');
    return this.prisma.lesson.create({
      data: {
        moduleId: input.moduleId,
        title: input.title,
        content: input.content,
        contentType: input.contentType,
        videoUrl: input.videoUrl || null,
        durationMins: input.durationMins,
        position: input.position ?? 0,
        isPublished: input.isPublished ?? false,
      },
    });
  }

  async getLesson(organizationId: string, id: string) {
    const row = await this.prisma.lesson.findFirst({
      where: {
        id,
        deletedAt: null,
        module: { course: { organizationId, deletedAt: null } },
      },
    });
    if (!row) throw AppError.notFound('Lesson not found');
    return row;
  }

  async updateLesson(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateLessonSchema>,
  ) {
    await this.getLesson(organizationId, id);
    return this.prisma.lesson.update({
      where: { id },
      data: {
        ...input,
        videoUrl: input.videoUrl === '' ? null : input.videoUrl,
      },
    });
  }

  async deleteLesson(organizationId: string, id: string) {
    await this.getLesson(organizationId, id);
    await this.prisma.lesson.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listEnrollments(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.status ? { status: query.status as never } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.enrollment.findMany({ where, skip, take, orderBy: { enrolledAt: 'desc' } }),
      this.prisma.enrollment.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createEnrollment(organizationId: string, input: z.infer<typeof createEnrollmentSchema>) {
    return this.prisma.enrollment.create({
      data: {
        organizationId,
        courseId: input.courseId,
        userId: input.userId,
        status: input.status,
      },
    });
  }

  async getEnrollment(organizationId: string, id: string) {
    const row = await this.prisma.enrollment.findFirst({ where: { id, organizationId } });
    if (!row) throw AppError.notFound('Enrollment not found');
    return row;
  }

  async updateEnrollment(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateEnrollmentSchema>,
  ) {
    await this.getEnrollment(organizationId, id);
    return this.prisma.enrollment.update({
      where: { id },
      data: {
        ...input,
        ...(input.status === 'COMPLETED' ? { completedAt: new Date() } : {}),
      },
    });
  }

  async deleteEnrollment(organizationId: string, id: string) {
    await this.getEnrollment(organizationId, id);
    await this.prisma.enrollment.delete({ where: { id } });
    return { success: true };
  }

  async listAssignments(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.status ? { status: query.status as never } : {}),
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
        status: input.status,
        dueAt: input.dueAt ? new Date(input.dueAt) : undefined,
        maxScore: input.maxScore,
      },
    });
  }

  async getAssignment(organizationId: string, id: string) {
    const row = await this.prisma.assignment.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!row) throw AppError.notFound('Assignment not found');
    return row;
  }

  async updateAssignment(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateAssignmentSchema>,
  ) {
    await this.getAssignment(organizationId, id);
    const { dueAt, ...rest } = input;
    return this.prisma.assignment.update({
      where: { id },
      data: { ...rest, ...(dueAt ? { dueAt: new Date(dueAt) } : {}) },
    });
  }

  async deleteAssignment(organizationId: string, id: string) {
    await this.getAssignment(organizationId, id);
    await this.prisma.assignment.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listExams(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.status ? { status: query.status as never } : {}),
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
        status: input.status,
        durationMins: input.durationMins,
        passingScore: input.passingScore,
        maxAttempts: input.maxAttempts,
      },
    });
  }

  async getExam(organizationId: string, id: string) {
    const row = await this.prisma.exam.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { questions: { orderBy: { position: 'asc' } } },
    });
    if (!row) throw AppError.notFound('Exam not found');
    return row;
  }

  async updateExam(organizationId: string, id: string, input: z.infer<typeof updateExamSchema>) {
    await this.getExam(organizationId, id);
    return this.prisma.exam.update({ where: { id }, data: input });
  }

  async deleteExam(organizationId: string, id: string) {
    await this.getExam(organizationId, id);
    await this.prisma.exam.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listCertificates(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.status ? { status: query.status as never } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.certificate.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
      this.prisma.certificate.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createCertificate(
    organizationId: string,
    input: z.infer<typeof createCertificateSchema>,
  ) {
    return this.prisma.certificate.create({
      data: {
        organizationId,
        courseId: input.courseId,
        userId: input.userId,
        certificateNo: input.certificateNo ?? `CERT-${generateToken(8).toUpperCase()}`,
        status: input.status,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
      },
    });
  }

  async getCertificate(organizationId: string, id: string) {
    const row = await this.prisma.certificate.findFirst({ where: { id, organizationId } });
    if (!row) throw AppError.notFound('Certificate not found');
    return row;
  }

  async updateCertificate(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateCertificateSchema>,
  ) {
    await this.getCertificate(organizationId, id);
    const { expiresAt, ...rest } = input;
    return this.prisma.certificate.update({
      where: { id },
      data: {
        ...rest,
        ...(expiresAt === null
          ? { expiresAt: null }
          : expiresAt
            ? { expiresAt: new Date(expiresAt) }
            : {}),
      },
    });
  }

  async deleteCertificate(organizationId: string, id: string) {
    await this.getCertificate(organizationId, id);
    await this.prisma.certificate.delete({ where: { id } });
    return { success: true };
  }
}
