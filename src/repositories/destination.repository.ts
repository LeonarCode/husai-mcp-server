import { prisma } from "../lib/prisma.js";

export const destinationRepository = {
  findAll() {
    return prisma.destinations.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true } } },
    });
  },

  findByIdWithPosts(id: number) {
    return prisma.destinations.findUnique({
      where: { id },
      include: { posts: { orderBy: { createdAt: "desc" } } },
    });
  },
};