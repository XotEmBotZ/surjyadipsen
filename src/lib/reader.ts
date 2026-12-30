import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../keystatic.config";
import { cache } from "react";
import { sortProjects } from "./utils";

export const getReader = cache(async () => {
  return createReader(process.cwd(), keystaticConfig);
});

export type Reader = Awaited<ReturnType<typeof getReader>>;

export const getProfile = cache(async () => {
  const reader = await getReader();
  return reader.singletons.profile.read().catch(() => null);
});

export const getPosts = cache(async () => {
  const reader = await getReader();
  const posts = (await reader.collections.posts.all().catch(() => [])) || [];
  return [...posts].sort((a, b) => {
    const dateA = a.entry.publishedDate
      ? new Date(a.entry.publishedDate).getTime()
      : 0;
    const dateB = b.entry.publishedDate
      ? new Date(b.entry.publishedDate).getTime()
      : 0;
    return dateB - dateA;
  });
});

export const getProjects = cache(async () => {
  const reader = await getReader();
  const projects =
    (await reader.collections.projects.all().catch(() => [])) || [];
  return sortProjects(projects);
});

export const getExperiences = cache(async () => {
  const reader = await getReader();
  const experiences =
    (await reader.collections.experience.all().catch(() => [])) || [];
  return [...experiences].sort(
    (a, b) =>
      new Date(b.entry.dateRange.start).getTime() -
      new Date(a.entry.dateRange.start).getTime()
  );
});

export const getTestimonials = cache(async () => {
  const reader = await getReader();
  return (await reader.collections.testimonials.all().catch(() => [])) || [];
});
