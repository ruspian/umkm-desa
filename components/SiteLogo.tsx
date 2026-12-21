"use client";

import { useSite } from "@/providers/siteProvider";
import { splitBrand } from "@/lib/brand";

export const SiteLogo = ({
  accentClass = "text-orange-500",
  firstClass,
}: {
  accentClass?: string;
  firstClass?: string;
}) => {
  const { siteName } = useSite();
  const [first, second] = splitBrand(siteName);

  return (
    <>
      <span className={firstClass}>{first}</span>
      <span className={accentClass}>{second}</span>
    </>
  );
};
