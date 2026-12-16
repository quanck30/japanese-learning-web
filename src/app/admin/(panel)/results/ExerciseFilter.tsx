"use client";

import { useRouter } from "next/navigation";

export function ExerciseFilter({ exercises, value }: { exercises: { slug: string; title: string }[]; value: string }) {
  const router = useRouter();
  return (
    <select
      aria-label="Lọc theo bài"
      value={value}
      onChange={(e) => router.push(e.target.value ? `/admin/results?slug=${encodeURIComponent(e.target.value)}` : "/admin/results")}
      className="mb-3 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm sm:w-80"
    >
      <option value="">Tất cả bài</option>
      {exercises.map((e) => (
        <option key={e.slug} value={e.slug}>{e.title}</option>
      ))}
    </select>
  );
}
