import type { Resource, ResourceSource } from "@/lib/cms/domain";

export type ResourceSourcePresentation = Readonly<{
  actionLabel: string;
  destination: string;
  typeLabel: string;
}>;

const getFileTypeLabel = (mimeType: string) => {
  const normalizedMimeType = mimeType.toLowerCase();

  if (normalizedMimeType === "application/pdf") {
    return "PDF";
  }
  if (normalizedMimeType.startsWith("audio/")) {
    return "Âm thanh";
  }
  if (normalizedMimeType.startsWith("video/")) {
    return "Video";
  }
  if (normalizedMimeType.startsWith("image/")) {
    return "Hình ảnh";
  }
  if (
    normalizedMimeType.startsWith("text/") ||
    normalizedMimeType === "application/msword" ||
    normalizedMimeType.includes("wordprocessingml")
  ) {
    return "Tài liệu";
  }
  if (
    normalizedMimeType.includes("spreadsheet") ||
    normalizedMimeType.includes("excel")
  ) {
    return "Bảng tính";
  }
  if (
    normalizedMimeType.includes("presentation") ||
    normalizedMimeType.includes("powerpoint")
  ) {
    return "Bài thuyết trình";
  }
  if (
    normalizedMimeType.includes("zip") ||
    normalizedMimeType.includes("compressed")
  ) {
    return "Tệp nén";
  }

  return "Tệp";
};

const getFileActionLabel = (typeLabel: string) => {
  switch (typeLabel) {
    case "Âm thanh":
      return "Nghe âm thanh";
    case "Hình ảnh":
      return "Xem hình ảnh";
    case "PDF":
      return "Mở PDF";
    case "Video":
      return "Xem video";
    default:
      return `Mở ${typeLabel.toLowerCase()}`;
  }
};

export function getResourceSourcePresentation(
  source: ResourceSource,
): ResourceSourcePresentation {
  if (source.kind === "external") {
    return {
      actionLabel: "Mở liên kết bên ngoài",
      destination: source.url,
      typeLabel: "Liên kết bên ngoài",
    };
  }

  const typeLabel = getFileTypeLabel(source.asset.mimeType);

  return {
    actionLabel: getFileActionLabel(typeLabel),
    destination: source.asset.url,
    typeLabel,
  };
}

export const getResourcePresentation = (resource: Resource) =>
  getResourceSourcePresentation(resource.source);
