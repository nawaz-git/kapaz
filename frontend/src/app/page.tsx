import { Container } from "@/components/layout";
import { Badge, Button, Card } from "@/components/ui";
import { BRAND } from "@/lib/constants";

export default function Home() {
  return (
    <Container className="py-12 sm:py-16">
      <section className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
        <div>
          <Badge tone="accent">New cotton basics</Badge>
          <h1 className="mt-4 max-w-3xl font-display text-6xl font-black leading-none text-foreground sm:text-7xl">
            {BRAND.tagline}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            Kapaz is a warm storefront foundation for browsing t-shirts, checking details, and
            moving from discovery into cart.
          </p>
          <Button className="mt-6" asChild>
            <a href="#catalogue-preview">Browse catalogue</a>
          </Button>
        </div>
        <Card className="p-5" id="catalogue-preview">
          <p className="text-sm font-semibold uppercase text-muted-foreground">Coming next</p>
          <p className="mt-3 font-display text-3xl font-extrabold text-foreground">
            Search, filters, product cards, and cart flows.
          </p>
        </Card>
      </section>
    </Container>
  );
}
