import { ServiceError } from "../lib/errors.js";
import { briefRepository } from "../repositories/brief.repository.js";

type Brief = { id: string; title: string; applicability: string; content: string };

/** Binabasa ang "# VB01 — Title" at ang "## 02. Applicability" na seksyon. */
function parseBrief(raw: string): Brief | null {
  const content = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const heading = content.match(/^#\s+(VB\d+)\s*[—–-]\s*(.+)$/m);
  if (!heading) return null;
  const section = content.match(/^##\s+\d+\.\s+Applicability[^\n]*\n+([\s\S]*?)(?=\n##\s|(?![\s\S]))/im);
  return {
    id: heading[1].toUpperCase(),
    title: heading[2].trim(),
    applicability: section ? section[1].trim() : "",
    content,
  };
}

async function loadBriefs(): Promise<Brief[]> {
  const files = await briefRepository.readAll();
  return files.map((file) => parseBrief(file.content)).filter((brief): brief is Brief => brief !== null);
}

/** Business logic: parsing at rules. Walang file access dito. */
export const briefService = {
  async list(keyword = "") {
    const needle = keyword.trim().toLowerCase();
    return (await loadBriefs())
      .filter((b) => !needle || `${b.id} ${b.title} ${b.applicability}`.toLowerCase().includes(needle))
      .map(({ id, title, applicability }) => ({ id, title, applicability }));
  },

  /** Buong markdown text ang ibinabalik. */
  async get(id: string) {
    const wanted = id.trim().toUpperCase();
    const brief = (await loadBriefs()).find((b) => b.id === wanted);
    if (!brief) {
      throw new ServiceError(`Visual brief '${id}' not found. Use list_visual_briefs to see the available briefs.`);
    }
    return brief.content;
  },
};