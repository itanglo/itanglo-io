import { createHash, timingSafeEqual } from "node:crypto";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import PostArticle from "@/components/PostArticle";
import { client } from "@/sanity/lib/client";
import { POST_BY_SLUG_QUERY, type Post } from "@/sanity/queries";

export const metadata: Metadata = {
  title: "Post preview",
  robots: { index: false, follow: false },
};

export default async function PostPreview({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ invalid?: string }>;
}) {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!token || !process.env.SANITY_PREVIEW_PASSWORD) {
    if (process.env.VERCEL_ENV !== "preview") notFound();

    const missing = [
      !token && "SANITY_API_READ_TOKEN",
      !process.env.SANITY_PREVIEW_PASSWORD && "SANITY_PREVIEW_PASSWORD",
    ].filter(Boolean);
    console.warn("Post preview configuration is missing:", missing.join(", "));

    return (
      <main className="mx-auto w-full max-w-sm">
        <h1 className="text-2xl">Preview setup incomplete</h1>
        <p>Check the deployment’s server logs for the missing configuration.</p>
      </main>
    );
  }

  const { slug } = await params;
  const path = `/posts/${encodeURIComponent(slug)}/preview`;
  const preview = await draftMode();

  if (!preview.isEnabled) {
    async function unlock(form: FormData) {
      "use server";

      const password = process.env.SANITY_PREVIEW_PASSWORD;
      const supplied = form.get("password");
      if (!password || !process.env.SANITY_API_READ_TOKEN) notFound();

      if (
        typeof supplied !== "string" ||
        !timingSafeEqual(
          createHash("sha256").update(password).digest(),
          createHash("sha256").update(supplied).digest(),
        )
      ) {
        redirect(`${path}?invalid=1`);
      }

      (await draftMode()).enable();
      redirect(path);
    }

    const { invalid } = await searchParams;
    return (
      <main className="mx-auto w-full max-w-sm">
        <form action={unlock} className="flex flex-col gap-3">
          <label htmlFor="password">Preview password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="rounded border p-2"
          />
          {invalid && <p role="alert">Incorrect preview password.</p>}
          <button className="self-start rounded border px-3 py-2">Open preview</button>
        </form>
      </main>
    );
  }

  const post = await client.withConfig({ token, perspective: "drafts" }).fetch<Post | null>(
    POST_BY_SLUG_QUERY,
    { slug },
    { cache: "no-store" },
  );
  if (!post) notFound();

  return <PostArticle post={post} />;
}
