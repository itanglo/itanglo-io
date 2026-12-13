import Image from "next/image";
import Link from "@/components/Link";
import PortableText from "@/components/PortableText";
import { formatPostDate } from "@/lib/formatDate";
import type { Post } from "@/sanity/queries";

type PostBlock = { markDefs?: { _type?: string; href?: string }[] };

async function getAlbumCard(post: Post) {
  if (post.category !== "Music Reviews") return null;

  const albumUrl = (post.body as PostBlock[])
    .flatMap((block) => block.markDefs ?? [])
    .find((mark) =>
      mark._type === "link" &&
      typeof mark.href === "string" &&
      /^https:\/\/[a-z0-9-]+\.bandcamp\.com\/album\/[a-z0-9-]+\/?(?:[?#][^\s]*)?$/i.test(mark.href)
    )?.href;

  if (!albumUrl) return null;

  const url = new URL(albumUrl);
  const href = url.origin + url.pathname;
  let image: string | undefined;

  try {
    const response = await fetch(href, {
      redirect: "error",
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 3600 },
    });
    if (response.ok) {
      const html = await response.text();
      image = html.match(/<meta\s+property="og:image"\s+content="(https:\/\/[a-z0-9-]+\.bcbits\.com\/img\/[a-z0-9_.-]+\.(?:jpg|jpeg|png|webp))"/i)?.[1];
    }
  } catch {
    // Keep the album link available if Bandcamp is temporarily unreachable.
  }

  return { href, image };
}

export default async function PostArticle({ post }: { post: Post }) {
  const album = await getAlbumCard(post);

  return (
    <main className="flex flex-col">
      <article className="max-w-[70ch] self-center">
        <header>
          <h2 className="text-3xl">{post.title}</h2>
          <p className="text-lg pt-2">
            Posted by <Link href="#">{post.author}</Link> on{" "}
            {formatPostDate(post.publishedAt)} in{" "}
            <Link href="#">{post.category}</Link>
          </p>
        </header>
        {album && (
          <a
            href={album.href}
            className="mt-8 block w-full max-w-[350px] overflow-hidden rounded border border-gray-300"
          >
            {album.image && (
              <Image
                src={album.image}
                alt=""
                width={350}
                height={350}
                unoptimized
                className="aspect-square h-auto w-full object-contain"
              />
            )}
            <div className="p-3">
              <p className="font-semibold">{post.title}</p>
              <p className="text-link underline">View album on Bandcamp</p>
            </div>
          </a>
        )}
        <div className="pt-8 [&_p]:mb-4">
          <PortableText value={post.body} />
        </div>
      </article>
    </main>
  );
}
