import { ServiceError } from "../lib/errors.js";
import { destinationRepository } from "../repositories/destination.repository.js";
import { postRepository } from "../repositories/post.repository.js";
import type { PostStatus } from "../models/post.model.js";

function requireText(value: string, field: string): string {
  const trimmed = value.trim();
  if (trimmed === "") throw new ServiceError(`'${field}' is required.`);
  return trimmed;
}

/** Business logic: validation at rules. Walang Prisma query dito. */
export const postService = {
  search(keyword: string, limit: number) {
    return postRepository.search(keyword, limit);
  },

  list(filter: { status?: PostStatus; destinationId?: number; limit: number }) {
    return postRepository.findMany(filter);
  },

  async get(id: number) {
    const post = await postRepository.findById(id);
    if (!post) throw new ServiceError(`Post #${id} not found.`);
    return post;
  },

  async createDraft(input: {
    destinationId: number;
    title: string;
    content: string;
    plannedDate?: string;
  }) {
    const destination = await destinationRepository.findById(input.destinationId);
    if (!destination) throw new ServiceError(`Destination #${input.destinationId} not found.`);

    const title = requireText(input.title, "title");
    const content = requireText(input.content, "content");

    const created = await postRepository.create({
      destinationId: destination.id,
      title,
      content,
      plannedDate: input.plannedDate ? new Date(input.plannedDate) : null,
    });
    return this.get(created.id);
  },

  async updateDraft(input: { id: number; title?: string; content?: string }) {
    const post = await this.get(input.id);

    if (post.status !== "draft") {
      throw new ServiceError(`Post #${post.id} is '${post.status}'. Drafts lang ang puwedeng i-edit.`);
    }
    if (input.title === undefined && input.content === undefined) {
      throw new ServiceError("Magbigay ng bagong 'title' o 'content' na ia-update.");
    }

    const title = requireText(input.title ?? post.title, "title");
    const content = requireText(input.content ?? post.content, "content");

    await postRepository.update(post.id, { title, content });
    return this.get(post.id);
  },
};