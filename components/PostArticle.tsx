import Link from "@/components/Link";
import PortableText from "@/components/PortableText";
import { formatPostDate } from "@/lib/formatDate";
import type { Post } from "@/sanity/queries";

export default function PostArticle({ post }: { post: Post }) {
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
        {post.bandcampAlbumId && /^\d+$/.test(post.bandcampAlbumId) && (
          <iframe
            title={`Bandcamp player for ${post.title}`}
            src={`https://bandcamp.com/EmbeddedPlayer/album=${post.bandcampAlbumId}/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/transparent=true/`}
            height={470}
            loading="lazy"
            className="mt-8 w-full max-w-[350px] border-0"
          />
        )}
        <div className="pt-8 [&_p]:mb-4">
          <PortableText value={post.body} />
        </div>
      </article>
    </main>
  );
}
