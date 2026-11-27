import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleCard } from "@/components/content/article-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { ArticlePagination } from "@/features/articles/article-pagination";
import {
  loadArticleCategory,
  parseArticlePage,
} from "@/features/articles/data";
import { canonicalPath } from "@/features/seo/canonical";
import type { Category } from "@/lib/cms/domain";

type ArticleCategoryPageProps = Readonly<{
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}>;

const categoryDescription = (category: Category) =>
  category.description ??
  `Khám phá các bài viết và suy ngẫm trong chuyên mục ${category.name}.`;

export async function generateMetadata({
  params,
  searchParams,
}: ArticleCategoryPageProps, parent: ResolvingMetadata): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const page = parseArticlePage(query.page);
  const result = await loadArticleCategory(slug, page);

  if (result.status === "not-found") {
    return {
      description: "Không tìm thấy chuyên mục bạn yêu cầu.",
      robots: { follow: false, index: false },
      title: "Không tìm thấy chuyên mục",
    };
  }

  if (result.status === "error") {
    return {
      description: "Khám phá bài viết và tĩnh nguyện theo chuyên mục.",
      robots: { follow: false, index: false },
      title: "Chuyên mục bài viết",
    };
  }

  const { category, listing } = result;
  const title =
    page > 1
      ? `Bài viết: ${category.name} — Trang ${page}`
      : `Bài viết: ${category.name}`;
  const socialTitle = `${title} | ${siteConfig.name}`;
  const description = categoryDescription(category);
  const canonical = canonicalPath(
    `/articles/category/${encodeURIComponent(category.slug)}`,
    page,
  );
  const socialImage = listing.items[0]?.featuredImage;
  const image = socialImage
    ? {
        alt: socialImage.alternativeText ?? socialTitle,
        height: socialImage.height ?? undefined,
        url: socialImage.url,
        width: socialImage.width ?? undefined,
      }
    : undefined;
  const parentMetadata = !image ? await parent : undefined;
  const openGraphImages = image
    ? [image]
    : parentMetadata?.openGraph?.images;
  const twitterImages = image
    ? [image.url]
    : parentMetadata?.twitter?.images;

  return {
    alternates: { canonical },
    description,
    openGraph: {
      description,
      images: openGraphImages,
      locale: "vi_VN",
      title: socialTitle,
      type: "website",
      url: canonical,
    },
    title,
    twitter: {
      card: twitterImages?.length ? "summary_large_image" : "summary",
      description,
      images: twitterImages,
      title: socialTitle,
    },
  };
}

function ArticleCategoryError({ slug }: Readonly<{ slug: string }>) {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <Section aria-labelledby="category-error-title" tone="calm">
        <Container size="reading">
          <p className="font-label text-label font-bold uppercase text-secondary">
            Chuyên mục bài viết
          </p>
          <h1
            className="motion-enter mt-5 text-balance font-display text-display font-extrabold"
            id="category-error-title"
          >
            Tạm thời chưa xem được chuyên mục này
          </h1>
          <p className="mt-6 text-pretty text-body-large text-calm-foreground">
            Hiện chưa tải được danh sách bài viết trong chuyên mục. Bạn vui lòng
            thử lại hoặc xem tất cả bài viết.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <LinkButton
              href={`/articles/category/${encodeURIComponent(slug)}`}
            >
              Thử lại
            </LinkButton>
            <LinkButton href="/articles" variant="outline">
              Xem tất cả bài viết
            </LinkButton>
          </div>
        </Container>
      </Section>
    </main>
  );
}

export default async function ArticleCategoryPage({
  params,
  searchParams,
}: ArticleCategoryPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const requestedPage = parseArticlePage(query.page);
  const result = await loadArticleCategory(slug, requestedPage);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "error") {
    return <ArticleCategoryError slug={slug} />;
  }

  const { category, listing } = result;
  const articles = listing.items;
  const basePath = `/articles/category/${encodeURIComponent(category.slug)}`;

  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <Section aria-labelledby="article-category-title" tone="calm">
        <Container size="wide">
          <div className="max-w-reading">
            <Link
              className="inline-flex min-h-11 items-center rounded-small py-2 font-label text-label font-bold text-secondary transition-colors duration-fast ease-standard hover:text-primary motion-reduce:transition-none"
              href="/articles"
            >
              <span aria-hidden="true">←</span>
              Tất cả bài viết
            </Link>
            <p className="mt-8 font-label text-label font-bold uppercase text-secondary">
              Chuyên mục bài viết
            </p>
            <h1
              className="motion-enter mt-5 text-balance font-display text-display font-extrabold"
              id="article-category-title"
            >
              {category.name}
            </h1>
            <p className="mt-6 whitespace-pre-line text-pretty text-body-large text-calm-foreground">
              {categoryDescription(category)}
            </p>
          </div>
        </Container>
      </Section>

      <Section aria-labelledby="category-articles-title" tone="white">
        <Container size="wide">
          <SectionHeading
            description={`${listing.pagination.total} bài viết trong chuyên mục này, mới nhất trước.`}
            eyebrow="Đọc và suy ngẫm"
            id="category-articles-title"
            tone="white"
            title={`Mới nhất trong ${category.name}`}
          />

          <div className="mt-10">
            {articles.length > 0 ? (
              <>
                <ul className="space-y-8">
                  {articles.map((article) => (
                    <li className="motion-reveal" key={article.id}>
                      <ArticleCard article={article} locale="vi" />
                    </li>
                  ))}
                </ul>
                <ArticlePagination
                  basePath={basePath}
                  currentPage={listing.pagination.page}
                  pageCount={listing.pagination.pageCount}
                />
              </>
            ) : (
              <EmptyState
                action={
                  requestedPage > 1 ? (
                    <LinkButton href={basePath}>Về trang đầu</LinkButton>
                  ) : (
                    <LinkButton href="/articles">Xem tất cả bài viết</LinkButton>
                  )
                }
                description={
                  requestedPage > 1
                    ? "Trang này chưa có bài viết nào được đăng. Hãy quay lại trang đầu của chuyên mục để tiếp tục khám phá."
                    : `Hiện chưa có bài viết nào trong chuyên mục ${category.name}. Bạn có thể xem tất cả các bài viết khác.`
                }
                title={
                  requestedPage > 1
                    ? "Chưa có bài viết ở trang này"
                    : "Chưa có bài viết nào trong chuyên mục này"
                }
              />
            )}
          </div>
        </Container>
      </Section>
    </main>
  );
}
