import Image from "next/image";
import Link from "@/components/Link";
import PortableText from "@/components/PortableText";
import { formatPostDate } from "@/lib/formatDate";
import type { Post } from "@/sanity/queries";

type PostBlock = { markDefs?: { _type?: string; href?: string }[] };

async function getAlbumCard(post: Post) {
  if (post.category !== "Music Reviews") return null;

  const href = (post.body as PostBlock[])
    .flatMap((block) => block.markDefs ?? [])
    .find((mark) => {
      if (mark._type !== "link" || typeof mark.href !== "string") return false;
      const url = URL.parse(mark.href);
      return (
        url?.protocol === "https:" &&
        url.host === "open.spotify.com" &&
        !url.username &&
        !url.password
      );
    })?.href;

  if (!href) return null;

  const endpoint = new URL("https://open.spotify.com/oembed");
  endpoint.searchParams.set("url", href);
  let image: string | undefined;

  try {
    const response = await fetch(endpoint, {
      redirect: "error",
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 3600 },
    });
    if (response.ok) {
      const { thumbnail_url: thumbnail } = await response.json();
      if (
        typeof thumbnail === "string" &&
        /^https:\/\/(?:i\.scdn\.co|[a-z0-9-]+\.spotifycdn\.com)\/image\/[a-z0-9]+$/i.test(thumbnail)
      ) {
        image = thumbnail;
      }
    }
  } catch {
    // Keep the album link available if Spotify is temporarily unreachable.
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
              <span className="mt-1 flex items-center gap-2 text-link underline">
                <Image src="/spotify-icon.svg" alt="" width={24} height={24} />
                View album on Spotify
              </span>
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
