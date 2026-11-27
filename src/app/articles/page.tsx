import type { Metadata } from "next";

import { ArticleCard } from "@/components/content/article-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { ArticlePagination } from "@/features/articles/article-pagination";
import {
  loadArticleListing,
  loadArticleSiteSettings,
  parseArticlePage,
} from "@/features/articles/data";
import { canonicalPath } from "@/features/seo/canonical";

type ArticlesPageProps = Readonly<{
  searchParams: Promise<{
    page?: string | string[];
  }>;
}>;

const listingDescription =
  "Đọc những bài viết, suy ngẫm Lời Chúa và chia sẻ đời sống giúp bạn bước đi với Chúa mỗi ngày.";

export async function generateMetadata({
  searchParams,
}: ArticlesPageProps): Promise<Metadata> {
  const [query, settings] = await Promise.all([
    searchParams,
    loadArticleSiteSettings(),
  ]);
  const page = parseArticlePage(query.page);
  const siteName = settings?.siteName ?? siteConfig.name;
  const title = page > 1 ? `Bài viết — Trang ${page}` : "Bài viết";
  const socialTitle = `${title} | ${siteName}`;
  const canonical = canonicalPath("/articles", page);
  const socialImage =
    settings?.defaultSeo?.socialImage ?? settings?.defaultSocialImage;
  const image = socialImage
    ? {
        alt: socialImage.alternativeText ?? socialTitle,
        height: socialImage.height ?? undefined,
        url: socialImage.url,
        width: socialImage.width ?? undefined,
      }
    : undefined;

  return {
    alternates: { canonical },
    description: listingDescription,
    openGraph: {
      description: listingDescription,
      images: image ? [image] : undefined,
      locale: "vi_VN",
      siteName,
      title: socialTitle,
      type: "website",
      url: canonical,
    },
    robots: settings?.defaultSeo?.noIndex
      ? { follow: true, index: false }
      : undefined,
    title,
    twitter: {
      card: image ? "summary_large_image" : "summary",
      description: listingDescription,
      images: image ? [image.url] : undefined,
      title: socialTitle,
    },
  };
}

export default async function ArticlesPage({
  searchParams,
}: ArticlesPageProps) {
  const query = await searchParams;
  const requestedPage = parseArticlePage(query.page);
  const listing = await loadArticleListing(requestedPage);
  const articles = listing?.items ?? [];

  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <Section aria-labelledby="articles-title" tone="calm">
        <Container size="wide">
          <div className="max-w-reading">
            <p className="font-label text-label font-bold uppercase text-secondary">
              Đọc và suy ngẫm
            </p>
            <h1
              className="motion-enter mt-5 text-balance font-display text-display font-extrabold"
              id="articles-title"
            >
              Bài viết cho đời sống đức tin mỗi ngày
            </h1>
            <p className="mt-6 text-pretty text-body-large text-calm-foreground">
              Khám phá những bài tĩnh nguyện, suy ngẫm Kinh Thánh và chia sẻ từ
              cộng đồng. Mỗi bài viết được gắn chuyên mục để bạn dễ dàng tìm đọc
              theo chủ đề mình quan tâm.
            </p>
          </div>
        </Container>
      </Section>

      <Section aria-labelledby="article-list-title" tone="white">
        <Container size="wide">
          <SectionHeading
            description={
              listing
                ? `${listing.pagination.total} bài viết, mới nhất trước.`
                : "Các bài viết đã đăng sẽ hiển thị tại đây khi kết nối được khôi phục."
            }
            eyebrow="Bài viết mới"
            id="article-list-title"
            tone="white"
            title="Khám phá các bài viết"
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
                  currentPage={listing?.pagination.page ?? requestedPage}
                  pageCount={listing?.pagination.pageCount ?? 0}
                />
              </>
            ) : listing ? (
              <EmptyState
                action={
                  requestedPage > 1 ? (
                    <LinkButton href="/articles">Về trang đầu</LinkButton>
                  ) : undefined
                }
                description={
                  requestedPage > 1
                    ? "Trang này chưa có bài viết nào được đăng. Hãy quay lại trang đầu để tiếp tục khám phá."
                    : "Những bài viết mới đang được chuẩn bị và sẽ sớm xuất hiện tại đây."
                }
                title={
                  requestedPage > 1
                    ? "Chưa có bài viết ở trang này"
                    : "Các bài viết mới sắp được đăng"
                }
              />
            ) : (
              <EmptyState
                action={<LinkButton href="/articles">Thử lại</LinkButton>}
                description="Hiện chưa tải được danh sách bài viết. Bạn vui lòng thử lại sau ít phút."
                title="Tạm thời chưa xem được bài viết"
              />
            )}
          </div>
        </Container>
      </Section>
    </main>
  );
}
