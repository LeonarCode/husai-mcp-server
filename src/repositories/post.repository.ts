import { prisma } from "../lib/prisma.js";

export const postRepository = {
  search(keyword: string, limit: number) {
    return prisma.posts.findMany({
      where: {
        OR: [{ title: { contains: keyword } }, { content: { contains: keyword } }],
      },
      include: { destination: { select: { id: true, name: true, location: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
};