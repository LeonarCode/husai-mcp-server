import { ServiceError } from "../lib/errors.js";
import { destinationRepository } from "../repositories/destination.repository.js";
/** Business logic: validation at rules. Walang Prisma query dito. */
export const destinationService = {
    list(keyword = "") {
        return destinationRepository.findAll(keyword.trim());
    },
    async get(id) {
        const destination = await destinationRepository.findByIdWithPosts(id);
        if (!destination)
            throw new ServiceError(`Destination #${id} not found.`);
        return destination;
    },
};
