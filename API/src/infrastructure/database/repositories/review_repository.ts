import { schemas } from '@/database/schema/index';
import { review } from '@/database/schema/review_schemas';
import { crud } from "@/infrastructure/database/crud_factory";
import { eq, and } from "drizzle-orm";
import { db } from "@/client";
import { notificationEnabled } from "@/modules/notification_gate";

export const ReviewRepository = {
  ...crud(review),
  create: async (data: typeof review.$inferInsert) => {
    return db.transaction(async (tx) => {
      const [created] = await tx.insert(review).values(data).returning();
      if (!created) throw new Error("Failed to create review");

      const [context] = await tx
        .select({
          projectTitle: schemas.project.title,
          reviewerName: schemas.user.name,
        })
        .from(schemas.project)
        .innerJoin(schemas.user, eq(schemas.user.id, created.reviewerId))
        .where(eq(schemas.project.id, created.projectId))
        .limit(1);

      if (created.reviewedUserId !== created.reviewerId && await notificationEnabled(created.reviewedUserId, "NEW_REVIEW")) {
        await tx.insert(schemas.notification).values({
          userId: created.reviewedUserId,
          type: "NEW_REVIEW",
          title: "Nova avaliação recebida",
          message: `${context?.reviewerName ?? "Um participante"} avaliou você no projeto \"${context?.projectTitle ?? "seu projeto"}\".`,
          projectId: created.projectId,
        });
      }

      return created;
    });
  },
  findById: async (id: string) => (await db.select().from(review).where(eq(review.id, id)).limit(1))[0],
  updateByReviewer: async (id: string, reviewerId: string, data: Record<string, unknown>) => (await db.update(review).set(data).where(and(eq(review.id, id), eq(review.reviewerId, reviewerId))).returning())[0],
  removeByReviewer: async (id: string, reviewerId: string) => (await db.delete(review).where(and(eq(review.id, id), eq(review.reviewerId, reviewerId))).returning())[0],

  /**
   * Fetch reviews received by a given user (programmer profile).
   */
  findReceivedByUser: async (userId: string, limit = 10, offset = 0) => {
    if (limit < 1 || limit > 100) throw new Error("Limit must be between 1 and 100");
    if (offset < 0) throw new Error("Offset must be >= 0");

    return (await import("@/client").then(({ db }) =>
        db
          .select({
            review: review,
            reviewer: schemas.user,
            project: schemas.project,
          })
          .from(review)
          .leftJoin(schemas.user, eq(review.reviewerId, schemas.user.id))
          .leftJoin(schemas.project, eq(review.projectId, schemas.project.id))
          .where(eq(review.reviewedUserId, userId))
          .limit(limit)
          .offset(offset)
      )) as Array<{
      review: typeof review.$inferSelect;
      reviewer: typeof schemas.user.$inferSelect;
      project: typeof schemas.project.$inferSelect;
    }>;
  },
};
