import type { ContentMap } from "../types.js";
import { awards, education, experience, interests, memberships, reviewing, service, skills, supervision } from "./collections.js";
import { publications } from "./publications.js";
import { site } from "./site.js";

export const seedSite = site;

export const seedContent: { [K in keyof ContentMap]: ContentMap[K][] } = {
  publications,
  interests,
  experience,
  education,
  awards,
  supervision,
  skills,
  service,
  reviewing,
  memberships,
};
