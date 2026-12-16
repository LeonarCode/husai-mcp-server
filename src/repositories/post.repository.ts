import { prisma } from "../lib/prisma.js";

const withDestination = {
  destination: { select: { id: true, name: true, location: true } },
} as const;

/** Database access lang: walang validation o business rules. */
export const postRepository = {
  search(keyword: string, limit: number) {
    return prisma.posts.findMany({
      where: {
        OR: [{ title: { contains: keyword } }, { content: { contains: keyword } }],
      },
      include: withDestination,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },

  findMany(filter: { status?: string; destinationId?: number; limit: number }) {
    return prisma.posts.findMany({
      where: {
        ...(filter.status ? { status: filter.status } : {}),
        ...(filter.destinationId ? { destination_id: filter.destinationId } : {}),
      },
      select: {
        id: true,
        destination_id: true,
        title: true,
        status: true,
        plannedDate: true,
      },
      orderBy: { id: "desc" },
      take: filter.limit,
    });
  },

  findById(id: number) {
    return prisma.posts.findUnique({ where: { id }, include: withDestination });
  },

  create(data: { destinationId: number; title: string; content: string, plannedDate?: Date | null }) {
    return prisma.posts.create({
      data: {
        destination_id: data.destinationId,
        title: data.title,
        content: data.content,
        status: "draft",
        plannedDate: data.plannedDate ?? null,
      },
    });
  },

  update(id: number, data: { title: string; content: string }) {
    return prisma.posts.update({ where: { id }, data });
  },
};