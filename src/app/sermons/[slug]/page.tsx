import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeferredVideoPlayer } from "@/components/content/deferred-video-player";
import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/link-button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { loadSermonDetail } from "@/features/sermons/data";
import type { Sermon } from "@/lib/cms/domain";
import { formatPublicationDate } from "@/lib/format-date";
import { getExternalVideoEmbed } from "@/lib/video";

type SermonPageProps = Readonly<{
  params: Promise<{ slug: string }>;
}>;

const metadataImage = (sermon: Sermon, title: string) => {
  const image = sermon.seo?.socialImage ?? sermon.thumbnail;

  return image
    ? {
        alt: image.alternativeText ?? title,
        height: image.height ?? undefined,
        url: image.url,
        width: image.width ?? undefined,
      }
    : undefined;
};

export async function generateMetadata({
  params,
}: SermonPageProps, parent: ResolvingMetadata): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadSermonDetail(slug);

  if (result.status === "not-found") {
    return {
      description: "Không tìm thấy bài giảng bạn yêu cầu.",
      robots: { follow: false, index: false },
      title: "Không tìm thấy bài giảng",
    };
  }

  if (result.status === "error") {
    return {
      description: "Xem và lắng nghe các bài giảng từ ban thanh niên.",
      robots: { follow: false, index: false },
      title: "Bài giảng",
    };
  }

  const { sermon } = result;
  const title = sermon.seo?.metaTitle ?? sermon.title;
  const description = sermon.seo?.metaDescription ?? sermon.summary;
  const image = metadataImage(sermon, title);
  const canonical =
    sermon.seo?.canonical ?? `/sermons/${encodeURIComponent(sermon.slug)}`;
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
      title,
      type: "website",
      url: canonical,
    },
    robots: sermon.seo?.noIndex
      ? { follow: true, index: false }
      : undefined,
    title,
    twitter: {
      card: twitterImages?.length ? "summary_large_image" : "summary",
      description,
      images: twitterImages,
      title,
    },
  };
}

function SermonErrorState() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <Section aria-labelledby="sermon-error-title" tone="surface">
        <Container size="reading">
          <p className="font-label text-label font-bold uppercase text-primary">
            Bài giảng
          </p>
          <h1
            className="motion-enter mt-5 text-balance font-display text-display font-extrabold"
            id="sermon-error-title"
          >
            Tạm thời chưa xem được bài giảng này
          </h1>
          <p className="mt-6 text-pretty text-body-large text-foreground">
            Hiện chưa tải được bài giảng. Bạn vui lòng quay lại thư viện bài
            giảng và thử lại sau ít phút.
          </p>
          <div className="mt-8">
            <LinkButton href="/sermons">Xem tất cả bài giảng</LinkButton>
          </div>
        </Container>
      </Section>
    </main>
  );
}

export default async function SermonPage({ params }: SermonPageProps) {
  const { slug } = await params;
  const result = await loadSermonDetail(slug);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "error") {
    return <SermonErrorState />;
  }

  const { sermon } = result;
  const videoEmbed = getExternalVideoEmbed(sermon.videoUrl);

  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <article>
        <Section aria-labelledby="sermon-title" tone="secondary">
          <Container size="reading">
            <Link
              className="inline-flex min-h-11 items-center rounded-small py-2 font-label text-label font-bold text-calm transition-colors duration-fast ease-standard hover:text-primary-foreground motion-reduce:transition-none"
              href="/sermons"
            >
              <span aria-hidden="true">←</span>
              Tất cả bài giảng
            </Link>
            <p className="mt-8 font-label text-label font-bold uppercase text-calm">
              {sermon.series ? (
                <>
                  <span className="sr-only">Loạt bài: </span>
                  {sermon.series.name}
                </>
              ) : (
                "Bài giảng"
              )}
            </p>
            <h1
              className="motion-enter mt-5 text-balance font-display text-display font-extrabold"
              id="sermon-title"
            >
              {sermon.title}
            </h1>
            <p className="mt-6 text-pretty text-body-large text-secondary-foreground">
              {sermon.summary}
            </p>
            <p className="mt-6 text-body-small text-secondary-foreground">
              <span className="sr-only">Diễn giả: </span>
              {sermon.speaker}
              <span aria-hidden="true"> · </span>
              <time dateTime={sermon.date}>
                {formatPublicationDate(sermon.date, "vi")}
              </time>
            </p>
          </Container>
        </Section>

        <Section aria-labelledby="sermon-video-title" tone="white">
          <Container size="wide">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
              <div>
                <h2
                  className="font-heading text-heading-2 font-bold"
                  id="sermon-video-title"
                >
                  Xem sứ điệp
                </h2>
                <div className="mt-8 overflow-hidden rounded-large border border-border bg-surface sm:rounded-xlarge">
                  {videoEmbed ? (
                    <DeferredVideoPlayer
                      contentTitle={sermon.title}
                      embed={videoEmbed}
                      playLabel="Phát bài giảng"
                      thumbnail={sermon.thumbnail}
                    />
                  ) : (
                    <div className="flex aspect-video flex-col items-center justify-center gap-5 bg-surface p-8 text-center">
                      <p className="max-w-reading text-foreground">
                        Video này sẽ mở trên trang web của nền tảng phát video.
                      </p>
                      <LinkButton href={sermon.videoUrl} variant="outline">
                        Xem video bài giảng
                      </LinkButton>
                    </div>
                  )}
                </div>
              </div>

              <aside
                aria-labelledby="sermon-details-title"
                className="motion-reveal rounded-large border border-border bg-background p-6 sm:rounded-xlarge sm:p-8"
              >
                <h2
                  className="font-heading text-heading-3 font-bold"
                  id="sermon-details-title"
                >
                  Thông tin bài giảng
                </h2>
                <dl className="mt-6 space-y-6">
                  <div>
                    <dt className="font-label text-label font-bold uppercase text-primary">
                      Diễn giả
                    </dt>
                    <dd className="mt-2 font-semibold">{sermon.speaker}</dd>
                  </div>
                  <div>
                    <dt className="font-label text-label font-bold uppercase text-primary">
                      Ngày
                    </dt>
                    <dd className="mt-2 text-body-small text-muted">
                      <time dateTime={sermon.date}>
                        {formatPublicationDate(sermon.date, "vi")}
                      </time>
                    </dd>
                  </div>
                  {sermon.biblePassage ? (
                    <div>
                      <dt className="font-label text-label font-bold uppercase text-primary">
                        Phân đoạn Kinh Thánh
                      </dt>
                      <dd className="mt-2 font-semibold">
                        {sermon.biblePassage}
                      </dd>
                    </div>
                  ) : null}
                  {sermon.series ? (
                    <div>
                      <dt className="font-label text-label font-bold uppercase text-primary">
                        Loạt bài
                      </dt>
                      <dd className="mt-2 font-semibold">
                        {sermon.series.name}
                      </dd>
                    </div>
                  ) : null}
                </dl>

                {sermon.audioUrl || sermon.notesUrl ? (
                  <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6">
                    {sermon.audioUrl ? (
                      <LinkButton href={sermon.audioUrl} variant="outline">
                        Nghe bản thu âm
                      </LinkButton>
                    ) : null}
                    {sermon.notesUrl ? (
                      <LinkButton href={sermon.notesUrl} variant="outline">
                        Mở ghi chú bài giảng
                      </LinkButton>
                    ) : null}
                  </div>
                ) : null}
              </aside>
            </div>
          </Container>
        </Section>
      </article>

      <Section aria-labelledby="sermon-next-title" tone="surface">
        <Container size="reading">
          <SectionHeading
            description="Tiếp tục khám phá những bài học Kinh Thánh từ các buổi nhóm của chúng mình."
            eyebrow="Tiếp tục lớn lên"
            id="sermon-next-title"
            tone="surface"
            title="Khám phá thêm bài giảng"
          />
          <div className="mt-8">
            <LinkButton href="/sermons">Xem tất cả bài giảng</LinkButton>
          </div>
        </Container>
      </Section>
    </main>
  );
}
