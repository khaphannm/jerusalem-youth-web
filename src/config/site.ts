export type SiteConfig = Readonly<{
  name: string;
  description: string;
}>;

export const siteConfig = {
  name: "Jerusalem Youth",
  description: "Cộng đồng người trẻ cùng lớn lên trong đức tin.",
} satisfies SiteConfig;
