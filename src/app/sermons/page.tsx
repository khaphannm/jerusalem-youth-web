import type { Metadata } from "next";

import { SermonCard } from "@/components/content/sermon-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { canonicalPath } from "@/features/seo/canonical";
import {
  loadSermonListing,
  loadSermonSiteSettings,
  parseSermonPage,
} from "@/features/sermons/data";

type SermonsPageProps = Readonly<{
  searchParams: Promise<{
    page?: string | string[];
  }>;
}>;

const listingDescription =
  "Xem và lắng nghe những bài giảng gần đây từ Jerusalem Youth, giúp bạn vững vàng trong Lời Chúa và đời sống mỗi ngày.";

export async function generateMetadata({
  searchParams,
}: SermonsPageProps): Promise<Metadata> {
  const [query, settings] = await Promise.all([
    searchParams,
    loadSermonSiteSettings(),
  ]);
  const page = parseSermonPage(query.page);
  const siteName = settings?.siteName ?? siteConfig.name;
  const title = page > 1 ? `Bài giảng — Trang ${page}` : "Bài giảng";
  const socialTitle = `${title} | ${siteName}`;
  const canonical = canonicalPath("/sermons", page);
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

export default async function SermonsPage({
  searchParams,
}: SermonsPageProps) {
  const query = await searchParams;
  const requestedPage = parseSermonPage(query.page);
  const listing = await loadSermonListing(requestedPage);
  const sermons = listing?.items ?? [];

  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <Section aria-labelledby="sermons-title" tone="surface">
        <Container size="wide">
          <div className="max-w-reading">
            <p className="font-label text-label font-bold uppercase text-primary">
              Xem và lắng nghe
            </p>
            <h1
              className="motion-enter mt-5 text-balance font-display text-display font-extrabold"
              id="sermons-title"
            >
              Sứ điệp nuôi dưỡng đức tin
            </h1>
            <p className="mt-6 text-pretty text-body-large text-foreground">
              Cùng lắng nghe Lời Chúa từ các buổi nhóm của chúng mình và áp dụng
              vào những lựa chọn mỗi ngày.
            </p>
          </div>
        </Container>
      </Section>

      <Section aria-labelledby="sermon-list-title" tone="white">
        <Container size="wide">
          <SectionHeading
            description={
              listing
                ? `${listing.pagination.total} bài giảng, mới nhất trước.`
                : "Các bài giảng đã đăng sẽ hiển thị tại đây khi kết nối được khôi phục."
            }
            eyebrow="Bài giảng gần đây"
            id="sermon-list-title"
            tone="white"
            title="Khám phá các bài giảng"
          />

          <div className="mt-10">
            {sermons.length > 0 ? (
              <>
                <ul className="space-y-8">
                  {sermons.map((sermon) => (
                    <li className="motion-reveal" key={sermon.id}>
                      <SermonCard locale="vi" sermon={sermon} />
                    </li>
                  ))}
                </ul>
                <Pagination
                  ariaLabel="Các trang bài giảng"
                  basePath="/sermons"
                  currentPage={listing?.pagination.page ?? requestedPage}
                  pageCount={listing?.pagination.pageCount ?? 0}
                />
              </>
            ) : listing ? (
              <EmptyState
                action={
                  requestedPage > 1 ? (
                    <LinkButton href="/sermons">Về trang đầu</LinkButton>
                  ) : undefined
                }
                description={
                  requestedPage > 1
                    ? "Trang này chưa có bài giảng nào được đăng. Hãy quay lại trang đầu để tiếp tục khám phá."
                    : "Các bài giảng mới sẽ xuất hiện tại đây sau khi được đăng."
                }
                title={
                  requestedPage > 1
                    ? "Chưa có bài giảng ở trang này"
                    : "Các bài giảng mới sắp được đăng"
                }
              />
            ) : (
              <EmptyState
                action={<LinkButton href="/sermons">Thử lại</LinkButton>}
                description="Hiện chưa tải được danh sách bài giảng. Bạn vui lòng thử lại sau ít phút."
                title="Tạm thời chưa xem được bài giảng"
              />
            )}
          </div>
        </Container>
      </Section>
    </main>
  );
}
