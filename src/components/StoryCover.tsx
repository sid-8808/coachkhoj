import Image from "next/image";
import { SportPhoto } from "@/components/SportPhoto";
import { storyPhoto } from "@/lib/stock";
import type { Post } from "@/lib/data";

const ALLOWED = /^https:\/\/(upload\.wikimedia\.org|[a-z0-9]+\.supabase\.co)\//;

/** The coach's own photo if an admin has added one (with credit), else the sport stock photo. */
export function StoryCover({ post, sizes, priority = false, inLink = false, className = "" }: {
  post: Post;
  sizes: string;
  priority?: boolean;
  inLink?: boolean;
  className?: string;
}) {
  if (post.cover_url && ALLOWED.test(post.cover_url)) {
    return (
      <>
        <Image
          src={post.cover_url}
          alt={post.subject_name ?? post.title}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover object-top ${className}`}
        />
        {post.cover_credit && !inLink && (
          <span className="absolute bottom-1.5 right-2 z-10 rounded bg-white/85 px-1.5 py-0.5 text-[10px] leading-none text-ink/70">
            {post.cover_credit_url ? (
              <a href={post.cover_credit_url} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-ink">
                {post.cover_credit}
              </a>
            ) : (
              post.cover_credit
            )}
          </span>
        )}
      </>
    );
  }
  return (
    <SportPhoto
      sport={post.sport?.slug}
      photo={storyPhoto(post.slug, post.sport?.slug)}
      sizes={sizes}
      priority={priority}
      credit={!inLink}
      className={className}
    />
  );
}
