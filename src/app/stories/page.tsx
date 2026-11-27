import type { Metadata } from "next";

import { StoryCard } from "@/components/content/story-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { canonicalPath } from "@/features/seo/canonical";
import {
  loadStoryListing,
  loadStorySiteSettings,
  parseStoryPage,
} from "@/features/stories/data";

type StoriesPageProps = Readonly<{
  searchParams: Promise<{
    page?: string | string[];
  }>;
}>;

const listingDescription =
  "Đọc những câu chuyện về đức tin, tình bạn, sự phục vụ và gắn bó từ cộng đồng Jerusalem Youth.";

export async function generateMetadata({
  searchParams,
}: StoriesPageProps): Promise<Metadata> {
  const [query, settings] = await Promise.all([
    searchParams,
    loadStorySiteSettings(),
  ]);
  const page = parseStoryPage(query.page);
  const siteName = settings?.siteName ?? siteConfig.name;
  const title = page > 1 ? `Câu chuyện — Trang ${page}` : "Câu chuyện";
  const socialTitle = `${title} | ${siteName}`;
  const canonical = canonicalPath("/stories", page);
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

export default async function StoriesPage({ searchParams }: StoriesPageProps) {
  const query = await searchParams;
  const requestedPage = parseStoryPage(query.page);
  const listing = await loadStoryListing(requestedPage);
  const stories = listing?.items ?? [];

  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <Section aria-labelledby="stories-title" tone="calm">
        <Container size="wide">
          <div className="max-w-reading">
            <p className="font-label text-label font-bold uppercase text-secondary">
              Cộng đồng của chúng mình
            </p>
            <h1
              className="motion-enter mt-5 text-balance font-display text-display font-extrabold"
              id="stories-title"
            >
              Câu chuyện về đức tin và sự gắn kết
            </h1>
            <p className="mt-6 text-pretty text-body-large text-calm-foreground">
              Lắng nghe những chia sẻ chân thật về sự trưởng thành, tình bạn,
              tinh thần phục vụ và niềm hy vọng trong cộng đồng người trẻ.
            </p>
          </div>
        </Container>
      </Section>

      <Section aria-labelledby="story-list-title" tone="white">
        <Container size="wide">
          <SectionHeading
            description={
              listing
                ? `${listing.pagination.total} câu chuyện, mới nhất trước.`
                : "Những câu chuyện đã đăng sẽ hiển thị tại đây khi kết nối được khôi phục."
            }
            eyebrow="Câu chuyện đời sống"
            id="story-list-title"
            tone="white"
            title="Khám phá các câu chuyện"
          />

          <div className="mt-10">
            {stories.length > 0 ? (
              <>
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {stories.map((story, index) => {
                    const featured = index === 0;

                    return (
                      <li
                        className={`motion-reveal ${featured ? "sm:col-span-2 lg:col-span-3" : ""}`}
                        key={story.id}
                      >
                        <StoryCard
                          featured={featured}
                          locale="vi"
                          story={story}
                        />
                      </li>
                    );
                  })}
                </ul>
                <Pagination
                  ariaLabel="Các trang câu chuyện"
                  basePath="/stories"
                  currentPage={listing?.pagination.page ?? requestedPage}
                  pageCount={listing?.pagination.pageCount ?? 0}
                />
              </>
            ) : listing ? (
              <EmptyState
                action={
                  requestedPage > 1 ? (
                    <LinkButton href="/stories">Về trang đầu</LinkButton>
                  ) : undefined
                }
                description={
                  requestedPage > 1
                    ? "Trang này chưa có câu chuyện nào được đăng. Hãy quay lại trang đầu để tiếp tục khám phá."
                    : "Chúng mình đang ghi lại những câu chuyện cộng đồng và sẽ sớm chia sẻ tại đây."
                }
                title={
                  requestedPage > 1
                    ? "Chưa có câu chuyện ở trang này"
                    : "Những câu chuyện cộng đồng sắp được chia sẻ"
                }
              />
            ) : (
              <EmptyState
                action={<LinkButton href="/stories">Thử lại</LinkButton>}
                description="Hiện chưa tải được danh sách câu chuyện. Bạn vui lòng thử lại sau ít phút."
                title="Tạm thời chưa xem được câu chuyện"
              />
            )}
          </div>
        </Container>
      </Section>
    </main>
  );
}
