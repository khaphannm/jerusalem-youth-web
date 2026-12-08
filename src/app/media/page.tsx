import type { Metadata, ResolvingMetadata } from "next";

import { MediaCard } from "@/components/content/media-card";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { loadMediaListing } from "@/features/media/data";

const mediaDescription =
  "Xem những hình ảnh và video được chia sẻ từ các buổi gặp gỡ, câu chuyện và bài giảng của Jerusalem Youth.";

export async function generateMetadata(
  _props: object,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const parentMetadata = await parent;
  const openGraphImages = parentMetadata?.openGraph?.images;
  const twitterImages = parentMetadata?.twitter?.images;

  return {
    alternates: { canonical: "/media" },
    description: mediaDescription,
    openGraph: {
      description: mediaDescription,
      images: openGraphImages,
      locale: "vi_VN",
      title: `Hình ảnh & video | ${siteConfig.name}`,
      type: "website",
      url: "/media",
    },
    title: "Hình ảnh & video",
    twitter: {
      card: twitterImages?.length ? "summary_large_image" : "summary",
      description: mediaDescription,
      images: twitterImages,
      title: `Hình ảnh & video | ${siteConfig.name}`,
    },
  };
}

export default async function MediaPage() {
  const listing = await loadMediaListing();
  const items = listing?.items ?? [];

  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Xem lại những hình ảnh và video đáng nhớ từ các sự kiện, câu chuyện và các buổi sinh hoạt."
        eyebrow="Đời sống cộng đồng"
        id="media-title"
        title="Những khoảnh khắc cùng nhau"
      />

      <Section aria-labelledby="media-list-title" className="pt-0" tone="white">
        <Container size="wide">
          <SectionHeading
            description="Những khoảnh khắc mới nhất từ Jerusalem Youth, sắp xếp theo thời gian cập nhật gần đây."
            eyebrow="Hình ảnh & video"
            id="media-list-title"
            tone="white"
            title="Khám phá thư viện hình ảnh"
          />

          <div className="mt-10">
            {items.length > 0 ? (
              <>
                {listing && listing.unavailableSourceCount > 0 ? (
                  <p
                    className="mb-6 rounded-small border border-border bg-surface px-4 py-3 text-body-small text-foreground"
                    role="status"
                  >
                    Một phần hình ảnh hoặc video tạm thời chưa hiển thị được.
                  </p>
                ) : null}
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <li className="motion-reveal" key={item.id}>
                      <MediaCard item={item} />
                    </li>
                  ))}
                </ul>
              </>
            ) : listing ? (
              <EmptyState
                action={
                  <LinkButton href="/stories">Đọc câu chuyện cộng đồng</LinkButton>
                }
                description="Hình ảnh và video sẽ xuất hiện tại đây sau khi các sự kiện, câu chuyện hoặc bài giảng được đăng."
                title="Thư viện hình ảnh sắp được cập nhật"
              />
            ) : (
              <EmptyState
                action={<LinkButton href="/media">Thử lại</LinkButton>}
                description="Hiện chưa tải được thư viện hình ảnh & video. Bạn vui lòng thử lại sau ít phút."
                title="Tạm thời chưa xem được hình ảnh & video"
              />
            )}
          </div>
        </Container>
      </Section>
    </main>
  );
}
