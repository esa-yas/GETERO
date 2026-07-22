import type { Notification } from '@getero/database';

// ---------------------------------------------------------------------------
// Response DTOs
// ---------------------------------------------------------------------------

export interface NotificationDto {
  id: string;
  organizationId: string;
  userId: string;
  channel: Notification['channel'];
  status: Notification['status'];
  title: string;
  body: string | null;
  link: string | null;
  metadata: Record<string, unknown>;
  isRead: boolean;
  readAt: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationListItemDto {
  id: string;
  channel: Notification['channel'];
  status: Notification['status'];
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface UnreadCountDto {
  total: number;
  byChannel: Partial<Record<Notification['channel'], number>>;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toIso(date: Date | null | undefined): string | null {
  return date ? date.toISOString() : null;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------

export function mapNotification(row: Notification): NotificationDto {
  return {
    id: row.id,
    organizationId: row.organizationId,
    userId: row.userId,
    channel: row.channel,
    status: row.status,
    title: row.title,
    body: row.body,
    link: row.link,
    metadata: asRecord(row.metadata),
    isRead: row.readAt !== null || row.status === 'READ',
    readAt: toIso(row.readAt),
    sentAt: toIso(row.sentAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapNotificationListItem(row: Notification): NotificationListItemDto {
  return {
    id: row.id,
    channel: row.channel,
    status: row.status,
    title: row.title,
    body: row.body,
    link: row.link,
    isRead: row.readAt !== null || row.status === 'READ',
    readAt: toIso(row.readAt),
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapUnreadCount(
  rows: Array<{ channel: Notification['channel']; _count: { _all: number } }>,
): UnreadCountDto {
  const byChannel: Partial<Record<Notification['channel'], number>> = {};
  let total = 0;
  for (const row of rows) {
    byChannel[row.channel] = row._count._all;
    total += row._count._all;
  }
  return { total, byChannel };
}
