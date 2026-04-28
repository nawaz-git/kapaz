import { BRAND } from "@/lib/constants";
import { BrandMark } from "./brand-mark";
import { Container } from "./container";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-bone/70">
      <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <BrandMark compact />
        <p className="max-w-md text-sm text-muted-foreground">{BRAND.tagline}</p>
      </Container>
    </footer>
  );
}
