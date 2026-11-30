import { schemas } from "@/database/schema";
import { crud } from "@/infrastructure/database/crud_factory";
import { and, asc, eq, sql, type SQL } from "drizzle-orm";
import { db } from "@/client";
import type { TicketCreate, TicketUpdate } from "@/database/data-transfer-object/ticket_dto";

const base = crud(schemas.ticket);

// Where clause restricting tickets to a project's client/assigned programmer.
const participantWhere = (projectId: string, userId: string): SQL<unknown> =>
  and(
    eq(schemas.ticket.projectId, projectId),
    sql`(
      ${schemas.project.clientId} = ${userId}
      OR ${schemas.project.programmerId} = ${userId}
    )`,
  ) as SQL<unknown>;

export const TicketRepository = {
  ...base,

  // All tickets across projects where the user is client or assigned programmer.
  findAllByUser: async (userId: string, limit = 10, offset = 0) => {
    if (limit < 1 || limit > 100) throw new Error("Limit must be between 1 and 100");
    if (offset < 0) throw new Error("Offset must be >= 0");

    const rows = await db
      .select({ ticketItem: schemas.ticket, authorName: schemas.user.name })
      .from(schemas.ticket)
      .innerJoin(schemas.project, eq(schemas.ticket.projectId, schemas.project.id))
      .innerJoin(schemas.user, eq(schemas.ticket.creatorId, schemas.user.id))
      .where(
        sql`(${schemas.project.clientId} = ${userId} OR ${schemas.project.programmerId} = ${userId})`,
      )
      .orderBy(asc(schemas.ticket.position), asc(schemas.ticket.createdAt))
      .limit(limit)
      .offset(offset);

    return rows.map(({ ticketItem, authorName }) => ({ ...ticketItem, authorName }));
  },

  findAllByProject: async (projectId: string, userId: string) => {
    const rows = await db
      .select({ ticketItem: schemas.ticket, authorName: schemas.user.name })
      .from(schemas.ticket)
      .innerJoin(schemas.project, eq(schemas.ticket.projectId, schemas.project.id))
      .innerJoin(schemas.user, eq(schemas.ticket.creatorId, schemas.user.id))
      .where(participantWhere(projectId, userId))
      .orderBy(asc(schemas.ticket.position), asc(schemas.ticket.createdAt));

    return rows.map(({ ticketItem, authorName }) => ({ ...ticketItem, authorName }));
  },

  createForProject: async (data: TicketCreate & { creatorId: string }) => {
    const project = await db
      .select({ id: schemas.project.id })
      .from(schemas.project)
      .where(
        and(
          eq(schemas.project.id, data.projectId),
          sql`(${schemas.project.clientId} = ${data.creatorId} OR ${schemas.project.programmerId} = ${data.creatorId})`,
        ),
      )
      .limit(1);

    if (!project.length) throw new Error("Project not found or unauthorized");

    const [{ nextPosition }] = await db
      .select({
        nextPosition: sql<number>`coalesce(max(${schemas.ticket.position}), -1) + 1`,
      })
      .from(schemas.ticket)
      .where(
        data.status === "DONE"
          ? and(eq(schemas.ticket.projectId, data.projectId), eq(schemas.ticket.status, "DONE"))
          : eq(schemas.ticket.projectId, data.projectId),
      );

    const created = await base.create({
      projectId: data.projectId,
      creatorId: data.creatorId,
      assigneeId: data.assigneeId ?? null,
      title: data.title,
      description: data.description ?? null,
      status: data.status ?? "BACKLOG",
      position: nextPosition,
    });

    const [author] = await db
      .select({ name: schemas.user.name })
      .from(schemas.user)
      .where(eq(schemas.user.id, data.creatorId))
      .limit(1);

    return { ...created, authorName: author?.name };
  },

  updateForUser: async (ticketId: string, userId: string, data: TicketUpdate) => {
    const allowed = await db
      .select({ id: schemas.ticket.id })
      .from(schemas.ticket)
      .innerJoin(schemas.project, eq(schemas.ticket.projectId, schemas.project.id))
      .where(
        and(
          eq(schemas.ticket.id, ticketId),
          sql`(${schemas.project.clientId} = ${userId} OR ${schemas.project.programmerId} = ${userId})`,
        ),
      )
      .limit(1);

    if (!allowed.length) throw new Error("Ticket not found or unauthorized");

    return base.update(eq(schemas.ticket.id, ticketId), data);
  },

  removeForUser: async (ticketId: string, userId: string) => {
    const allowed = await db
      .select({ id: schemas.ticket.id })
      .from(schemas.ticket)
      .innerJoin(schemas.project, eq(schemas.ticket.projectId, schemas.project.id))
      .where(
        and(
          eq(schemas.ticket.id, ticketId),
          sql`(${schemas.project.clientId} = ${userId} OR ${schemas.project.programmerId} = ${userId})`,
        ),
      )
      .limit(1);

    if (!allowed.length) throw new Error("Ticket not found or unauthorized");

    return base.remove(eq(schemas.ticket.id, ticketId));
  },

  // Live kanban counters per project grouped by status.
  countByProjects: async (projectIds: string): Promise<Record<string, Record<string, number>>> => {
    const ids = projectIds.split(",").map((id) => id.trim()).filter((id) => id.length > 0);
    if (!ids.length) return {};

    const rows = await db
      .select({
        projectId: schemas.ticket.projectId,
        status: schemas.ticket.status,
        total: sql<number>`count(*)::int`,
      })
      .from(schemas.ticket)
      .where(sql`${schemas.ticket.projectId} in ${ids}`)
      .groupBy(schemas.ticket.projectId, schemas.ticket.status);

    const counts: Record<string, Record<string, number>> = {};
    for (const row of rows) {
      counts[row.projectId] = { ...(counts[row.projectId] ?? {}), [row.status]: row.total };
    }
    return counts;
  },
};
