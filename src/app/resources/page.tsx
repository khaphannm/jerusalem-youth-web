import type { Metadata } from "next";

import { ResourceCard } from "@/components/content/resource-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { canonicalPath } from "@/features/seo/canonical";
import {
  loadResourceListing,
  loadResourceSiteSettings,
  parseResourcePage,
} from "@/features/resources/data";

type ResourcesPageProps = Readonly<{
  searchParams: Promise<{
    page?: string | string[];
  }>;
}>;

const listingDescription =
  "Tìm tài liệu hướng dẫn, sách nhỏ và các liên kết hữu ích để cùng lớn lên trong đức tin và phục vụ cộng đồng.";

export async function generateMetadata({
  searchParams,
}: ResourcesPageProps): Promise<Metadata> {
  const [query, settings] = await Promise.all([
    searchParams,
    loadResourceSiteSettings(),
  ]);
  const page = parseResourcePage(query.page);
  const siteName = settings?.siteName ?? siteConfig.name;
  const title = page > 1 ? `Tài liệu — Trang ${page}` : "Tài liệu";
  const socialTitle = `${title} | ${siteName}`;
  const canonical = canonicalPath("/resources", page);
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

export default async function ResourcesPage({
  searchParams,
}: ResourcesPageProps) {
  const query = await searchParams;
  const requestedPage = parseResourcePage(query.page);
  const listing = await loadResourceListing(requestedPage);
  const resources = listing?.items ?? [];

  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <Section aria-labelledby="resources-title" tone="surface">
        <Container size="wide">
          <div className="max-w-reading">
            <p className="font-label text-label font-bold uppercase text-primary">
              Hỗ trợ thiết thực
            </p>
            <h1
              className="motion-enter mt-5 text-balance font-display text-display font-extrabold"
              id="resources-title"
            >
              Tài liệu cho đời sống đức tin mỗi ngày
            </h1>
            <p className="mt-6 text-pretty text-body-large text-foreground">
              Khám phá các tài liệu học Kinh Thánh, cẩm nang sinh hoạt và những
              liên kết tin cậy giúp bạn trưởng thành và phục vụ.
            </p>
          </div>
        </Container>
      </Section>

      <Section aria-labelledby="resource-list-title" tone="white">
        <Container size="wide">
          <SectionHeading
            description={
              listing
                ? `${listing.pagination.total} tài liệu, mới nhất trước.`
                : "Các tài liệu đã đăng sẽ hiển thị tại đây khi kết nối được khôi phục."
            }
            eyebrow="Thư viện tài liệu"
            id="resource-list-title"
            tone="white"
            title="Khám phá các tài liệu"
          />

          <div className="mt-10">
            {resources.length > 0 ? (
              <>
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {resources.map((resource) => (
                    <li className="motion-reveal" key={resource.id}>
                      <ResourceCard resource={resource} />
                    </li>
                  ))}
                </ul>
                <Pagination
                  ariaLabel="Các trang tài liệu"
                  basePath="/resources"
                  currentPage={listing?.pagination.page ?? requestedPage}
                  pageCount={listing?.pagination.pageCount ?? 0}
                />
              </>
            ) : listing ? (
              <EmptyState
                action={
                  requestedPage > 1 ? (
                    <LinkButton href="/resources">Về trang đầu</LinkButton>
                  ) : undefined
                }
                description={
                  requestedPage > 1
                    ? "Trang này chưa có tài liệu nào được đăng. Hãy quay lại trang đầu để tiếp tục khám phá."
                    : "Các tài liệu hướng dẫn và liên kết hữu ích sẽ xuất hiện tại đây sau khi được đăng."
                }
                title={
                  requestedPage > 1
                    ? "Chưa có tài liệu ở trang này"
                    : "Các tài liệu mới sắp được đăng"
                }
              />
            ) : (
              <EmptyState
                action={<LinkButton href="/resources">Thử lại</LinkButton>}
                description="Hiện chưa tải được danh sách tài liệu. Bạn vui lòng thử lại sau ít phút."
                title="Tạm thời chưa xem được tài liệu"
              />
            )}
          </div>
        </Container>
      </Section>
    </main>
  );
}
