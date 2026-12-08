import { LinkButton } from "@/components/ui/link-button";
import { PageIntro } from "@/components/ui/page-intro";

export default function EventNotFound() {
  return (
    <main className="flex-1" id="main-content" lang="vi" tabIndex={-1}>
      <PageIntro
        description="Sự kiện này có thể đã được chuyển hoặc chưa được đăng. Hãy xem danh sách sự kiện để tìm buổi gặp gỡ tiếp theo."
        eyebrow="Sự kiện"
        id="event-not-found-title"
        title="Không tìm thấy sự kiện"
      >
        <div className="mt-8">
          <LinkButton href="/events">Xem tất cả sự kiện</LinkButton>
        </div>
      </PageIntro>
    </main>
  );
}
