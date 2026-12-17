import { prisma } from "../lib/prisma.js";
/** Database access lang: walang validation o business rules. */
export const destinationRepository = {
    findAll(keyword = "") {
        return prisma.destinations.findMany({
            where: keyword
                ? { OR: [{ name: { contains: keyword } }, { location: { contains: keyword } }] }
                : undefined,
            orderBy: { name: "asc" },
            include: { _count: { select: { posts: true } } },
        });
    },
    findById(id) {
        return prisma.destinations.findUnique({ where: { id } });
    },
    findByIdWithPosts(id) {
        return prisma.destinations.findUnique({
            where: { id },
            include: { posts: { orderBy: { createdAt: "desc" } } },
        });
    },
};
