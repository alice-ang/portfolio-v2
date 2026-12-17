import { getPayload } from "payload";
import config from "@payload-config";
import { AboutData } from "./types";

export const fetchAboutLocal = async (): Promise<AboutData> => {
  const payload = await getPayload({ config });

  const result = await payload.find({
    collection: "pages",
    where: { slug: { equals: "about" } },
    depth: 1,
    limit: 1,
  });

  const doc = result.docs?.[0] as any;

  if (!doc) {
    return { heading: "", bio: null, images: [], experience: [] };
  }

  return {
    heading: doc.heading ?? "",
    bio: doc.bio ?? null,
    images: (doc.images ?? []).map((item: any) => ({
      image: {
        id: String(item.image?.id ?? ""),
        url: item.image?.url ?? "",
        alt: item.image?.alt ?? "",
      },
      link: item.link || undefined,
    })),
    experience: (doc.experience ?? []).map((e: any) => ({
      company: e.company ?? "",
      role: e.role ?? "",
      year: e.year ?? "",
    })),
  };
};
