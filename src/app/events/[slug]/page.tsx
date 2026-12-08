import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RichText } from "@/components/content/rich-text";
import { Container } from "@/components/ui/container";
import { ContentImage } from "@/components/ui/content-image";
import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { loadEventDetail } from "@/features/events/data";
import { getEventStatus } from "@/features/events/dates";
import { EventStatusBadge } from "@/features/events/event-status-badge";
import { getEventRegistrationState } from "@/features/events/registration";
import { RegistrationPanel } from "@/features/events/registration-panel";
import { buildEventStructuredData } from "@/features/events/structured-data";
import type { Event } from "@/lib/cms/domain";
import { formatEventDateTime } from "@/lib/format-date";
import { serializeStructuredData } from "@/lib/seo/structured-data";

type EventPageProps = Readonly<{
  params: Promise<{ slug: string }>;
}>;

const metadataImage = (event: Event, title: string) => {
  const image = event.seo?.socialImage ?? event.banner;

  return {
    alt: image.alternativeText ?? title,
    height: image.height ?? undefined,
    url: image.url,
    width: image.width ?? undefined,
  };
};

export async function generateMetadata({
  params,
}: EventPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadEventDetail(slug);

  if (result.status === "not-found") {
    return {
      description: "Không tìm thấy sự kiện bạn yêu cầu.",
      robots: { follow: false, index: false },
      title: "Không tìm thấy sự kiện",
    };
  }

  if (result.status === "error") {
    return {
      description: "Xem các buổi gặp gỡ và sự kiện của ban thanh niên.",
      robots: { follow: false, index: false },
      title: "Sự kiện",
    };
  }

  const { event } = result;
  const title = event.seo?.metaTitle ?? event.title;
  const description = event.seo?.metaDescription ?? event.summary;
  const image = metadataImage(event, title);
  const canonical =
    event.seo?.canonical ?? `/events/${encodeURIComponent(event.slug)}`;

  return {
    alternates: { canonical },
    description,
    openGraph: {
      description,
      images: [image],
      locale: "vi_VN",
      title,
      type: "website",
      url: canonical,
    },
    robots: event.seo?.noIndex
      ? { follow: true, index: false }
      : undefined,
    title,
    twitter: {
      card: "summary_large_image",
      description,
      images: [image.url],
      title,
    },
  };
}

function EventErrorState() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Hiện chưa tải được sự kiện. Bạn vui lòng quay lại danh sách sự kiện và thử lại sau ít phút."
        eyebrow="Sự kiện"
        id="event-error-title"
        title="Tạm thời chưa xem được sự kiện này"
      >
        <div className="mt-8">
          <LinkButton href="/events">Xem tất cả sự kiện</LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params;
  const result = await loadEventDetail(slug);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "error") {
    return <EventErrorState />;
  }

  const { event } = result;
  const now = new Date();
  const eventStatus = getEventStatus(event, now);
  const registrationState = getEventRegistrationState(event, now);

  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <article>
        <script
          dangerouslySetInnerHTML={{
            __html: serializeStructuredData(buildEventStructuredData(event)),
          }}
          type="application/ld+json"
        />

        <PageIntro
          backLink={{ href: "/events", label: "Tất cả sự kiện" }}
          description={event.summary}
          eyebrow={<EventStatusBadge locale="vi" status={eventStatus} />}
          id="event-title"
          title={event.title}
        />

        <Section aria-label="Ảnh sự kiện" spacing="compact" className="pt-0" tone="white">
          <Container size="wide">
            <div className="motion-settle overflow-hidden rounded-large border border-border bg-surface sm:rounded-xlarge">
              <ContentImage
                asset={event.banner}
                className="aspect-[16/9] h-auto w-full object-cover"
                sizes="(min-width: 1280px) 1152px, 100vw"
              />
            </div>
          </Container>
        </Section>

        <Section aria-label="Thông tin sự kiện" tone="white">
          <Container size="wide">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
              <div>
                <h2 className="font-heading text-heading-2 font-bold">
                  Về sự kiện này
                </h2>
                <div className="mt-8">
                  <RichText content={event.description} />
                </div>
              </div>

              <div className="space-y-6">
                <aside
                  aria-labelledby="event-practical-details-title"
                  className="motion-reveal rounded-large border border-border bg-background p-6 sm:rounded-xlarge sm:p-8"
                >
                  <h2
                    className="font-heading text-heading-3 font-bold"
                    id="event-practical-details-title"
                  >
                    Thời gian và địa điểm
                  </h2>
                  <dl className="mt-6 space-y-6">
                    <div>
                      <dt className="font-label text-label font-bold uppercase text-primary">
                        Ngày giờ
                      </dt>
                      <dd className="mt-2 text-body-small text-muted">
                        <time dateTime={event.startDateTime}>
                          {formatEventDateTime(event.startDateTime, "vi")}
                        </time>
                        {event.endDateTime ? (
                          <>
                            {" – "}
                            <time dateTime={event.endDateTime}>
                              {formatEventDateTime(event.endDateTime, "vi")}
                            </time>
                          </>
                        ) : null}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-label text-label font-bold uppercase text-primary">
                        Địa điểm
                      </dt>
                      <dd className="mt-2 font-semibold">
                        {event.locationName}
                      </dd>
                      {event.address ? (
                        <dd className="mt-1 whitespace-pre-line text-body-small text-muted">
                          {event.address}
                        </dd>
                      ) : null}
                    </div>
                    {event.contactName ? (
                      <div>
                        <dt className="font-label text-label font-bold uppercase text-primary">
                          Liên hệ
                        </dt>
                        <dd className="mt-2 text-body-small text-muted">
                          {event.contactName}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                  {event.mapUrl || event.contactLink ? (
                    <div className="mt-6 flex flex-wrap gap-3">
                      {event.mapUrl ? (
                        <LinkButton href={event.mapUrl} variant="outline">
                          Xem bản đồ
                        </LinkButton>
                      ) : null}
                      {event.contactLink ? (
                        <LinkButton href={event.contactLink} variant="outline">
                          Liên hệ {event.contactName ?? "ban tổ chức"}
                        </LinkButton>
                      ) : null}
                    </div>
                  ) : null}
                </aside>

                <RegistrationPanel state={registrationState} />
              </div>
            </div>
          </Container>
        </Section>

        {event.gallery.length > 0 ? (
          <Section aria-labelledby="event-gallery-title" tone="surface">
            <Container size="wide">
              <SectionHeading
                description="Thêm những khoảnh khắc từ buổi gặp gỡ này."
                eyebrow="Hình ảnh sự kiện"
                id="event-gallery-title"
                tone="surface"
                title="Nhìn gần hơn"
              />
              <ul className="mt-10 grid gap-6 sm:grid-cols-2">
                {event.gallery.map((image) => (
                  <li
                    className="motion-reveal overflow-hidden rounded-large border border-border bg-background sm:rounded-xlarge"
                    key={image.id}
                  >
                    <ContentImage
                      asset={image}
                      className="aspect-[4/3] h-full w-full object-cover"
                      sizes="(min-width: 640px) 50vw, 100vw"
                    />
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        ) : null}
      </article>

      <Section aria-labelledby="event-next-title" tone="secondary">
        <Container size="reading">
          <SectionHeading
            description="Tìm một buổi gặp gỡ khác và lên kế hoạch tham gia cùng Ban thanh niên."
            eyebrow="Tiếp tục gặp gỡ"
            id="event-next-title"
            tone="secondary"
            title="Khám phá thêm sự kiện"
          />
          <div className="mt-8">
            <LinkButton href="/events">Xem tất cả sự kiện</LinkButton>
          </div>
        </Container>
      </Section>
    </main>
  );
}
