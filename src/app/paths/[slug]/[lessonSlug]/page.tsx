import React from "react";
import { notFound } from "next/navigation";
import { getLessonDetail } from "@/lib/queries";
import { LessonReaderClient } from "@/components/paths/LessonReaderClient";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lessonSlug: string }>;
}) {
  const { slug, lessonSlug } = await params;
  const lesson = await getLessonDetail(slug, lessonSlug);

  if (!lesson) {
    notFound();
  }

  return <LessonReaderClient lesson={lesson} />;
}
