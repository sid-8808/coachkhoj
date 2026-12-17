"use server";

import { getPublicContact } from "@/lib/data";

/** Fetched only when a visitor clicks, so phone and email never sit in the page source for scrapers. */
export async function revealContact(coachId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(coachId)) return null;
  return getPublicContact(coachId);
}
