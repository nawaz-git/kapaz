"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Container } from "@/components/layout";
import { ProductImage } from "@/components/product/product-image";
import { Badge, Button, Card, EmptyState, Field, Input, Skeleton, cn } from "@/components/ui";
import { productApi } from "@/lib/api";
import { getProductPlaceholderImage, PRODUCT_COLOUR_OPTIONS } from "@/lib/product-colours";
import type { ApiError, Product, ProductInput } from "@/lib/types";
import { getApiErrorMessage } from "@/lib/utils";
import { useAuth } from "@/state/auth-store";

type ProductFormValues = {
  name: string;
  type: string;
  gender: string;
  colour: string;
  price: number;
  quantity: number;
  imageUrl: string;
  description: string;
};

type DashboardState = {
  error: string | null;
  loading: boolean;
  products: Product[];
};

const TYPE_OPTIONS = [
  "Crew Neck",
  "Polo",
  "V Neck",
  "Oversized",
  "Crop",
  "Henley",
  "Longline",
  "Relaxed",
  "Pocket",
  "Performance",
] as const;

const GENDER_OPTIONS = ["Men", "Women", "Unisex"] as const;
const COLOUR_OPTIONS = PRODUCT_COLOUR_OPTIONS;

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function getPlaceholderImagePath(colour: string) {
  return getProductPlaceholderImage(colour);
}

function getLocalPlaceholderImageUrl(colour: string) {
  const path = getPlaceholderImagePath(colour);

  if (typeof window === "undefined") {
    return `http://localhost:3000${path}`;
  }

  return new URL(path, window.location.origin).toString();
}

function toProductInput(values: ProductFormValues): ProductInput {
  return {
    name: values.name.trim(),
    type: values.type,
    gender: values.gender,
    colour: values.colour,
    price: Number(values.price),
    quantity: Number(values.quantity),
    imageUrl: values.imageUrl.trim() || getLocalPlaceholderImageUrl(values.colour),
    description: values.description.trim(),
  };
}

function SelectField({
  children,
  invalid,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
}) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(
        "h-11 w-full rounded-md border bg-cream px-3.5 text-sm text-foreground shadow-none transition duration-150 focus:border-ochre focus:outline-none focus:ring-3 focus:ring-ochre/15 disabled:cursor-not-allowed disabled:bg-bone disabled:text-stone",
        invalid
          ? "border-destructive focus:border-destructive focus:ring-destructive/10"
          : "border-border",
      )}
      {...props}
    >
      {children}
    </select>
  );
}

function TextAreaField({
  invalid,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
}) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        "min-h-28 w-full resize-y rounded-md border bg-cream px-3.5 py-3 text-sm text-foreground shadow-none transition duration-150 placeholder:text-stone focus:border-ochre focus:outline-none focus:ring-3 focus:ring-ochre/15 disabled:cursor-not-allowed disabled:bg-bone disabled:text-stone",
        invalid
          ? "border-destructive focus:border-destructive focus:ring-destructive/10"
          : "border-border",
      )}
      {...props}
    />
  );
}

export function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, status: authStatus } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardState>({
    error: null,
    loading: true,
    products: [],
  });
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"products" | "add">("products");

  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<ProductFormValues>({
    defaultValues: {
      name: "",
      type: "",
      gender: "",
      colour: "",
      price: 750,
      quantity: 1,
      imageUrl: getLocalPlaceholderImageUrl(""),
      description: "",
    },
  });
  const selectedColour = useWatch({ control, name: "colour" }) ?? "";

  const loadProducts = useCallback(async () => {
    setDashboard((current) => ({ ...current, error: null, loading: true }));

    const result = await productApi.mine();

    if (!result.ok) {
      setDashboard({
        error: getApiErrorMessage(result.error),
        loading: false,
        products: [],
      });
      return;
    }

    setDashboard({
      error: null,
      loading: false,
      products: result.data.products,
    });
  }, []);

  useEffect(() => {
    if (authStatus === "anonymous") {
      router.replace(`/login?returnTo=${encodeURIComponent("/dashboard")}`);
      return;
    }

    if (authStatus === "authenticated") {
      const timeoutId = window.setTimeout(() => {
        void loadProducts();
      }, 0);

      return () => window.clearTimeout(timeoutId);
    }
  }, [authStatus, loadProducts, router]);

  useEffect(() => {
    setValue("imageUrl", getLocalPlaceholderImageUrl(selectedColour), {
      shouldDirty: Boolean(selectedColour),
      shouldValidate: false,
    });
  }, [selectedColour, setValue]);

  const stats = useMemo(() => {
    const totalProducts = dashboard.products.length;
    const inStock = dashboard.products.filter((product) => product.quantity > 0).length;
    const lowStock = dashboard.products.filter(
      (product) => product.quantity > 0 && product.quantity <= 3,
    ).length;
    const catalogueValue = dashboard.products.reduce(
      (sum, product) => sum + product.price * product.quantity,
      0,
    );

    return { catalogueValue, inStock, lowStock, totalProducts };
  }, [dashboard.products]);

  async function onSubmit(values: ProductFormValues) {
    setFormError(null);
    setFormMessage(null);

    const result = await productApi.create(toProductInput(values));

    if (!result.ok) {
      setFormError(getApiErrorMessage(result.error));
      return;
    }

    reset({
      name: "",
      type: "",
      gender: "",
      colour: "",
      price: 750,
      quantity: 1,
      imageUrl: getLocalPlaceholderImageUrl(""),
      description: "",
    });
    setFormMessage(`${result.data.product.name} is now live in the catalogue.`);
    setActiveTab("products");
    await loadProducts();
  }

  async function deleteProduct(product: Product) {
    setDeletingId(product.id);
    setFormError(null);
    setFormMessage(null);

    const result = await productApi.remove(product.id);

    if (!result.ok) {
      const error = result.error as ApiError;
      setFormError(getApiErrorMessage(error));
      setDeletingId(null);
      return;
    }

    setFormMessage(`${product.name} was removed from the catalogue.`);
    await loadProducts();
    setDeletingId(null);
  }

  if (authStatus === "idle" || authStatus === "loading") {
    return (
      <Container className="py-8 sm:py-12">
        <Skeleton className="h-40 w-full" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          <Skeleton className="h-160" />
          <Skeleton className="h-160" />
        </div>
      </Container>
    );
  }

  if (!isAuthenticated) {
    return (
      <Container className="py-10">
        <EmptyState
          action={<Button onClick={() => router.push("/login?returnTo=%2Fdashboard")}>Sign in</Button>}
          description="Product management is protected so only signed-in users can make catalogue changes."
          title="Sign in to open the dashboard."
        />
      </Container>
    );
  }

  return (
    <Container className="py-8 sm:py-12">
      <section className="pb-2 sm:pb-4">
        <div>
          <h1 className="font-display text-4xl font-black leading-none text-foreground sm:text-5xl">
            Your catalogue.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-stone sm:text-base">
            Add, manage, or remove products you sell on Kapaz.
          </p>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="TOTAL PRODUCTS" value={String(stats.totalProducts)} />
        <StatCard label="IN STOCK" value={String(stats.inStock)} />
        <StatCard label="LOW STOCK" subtext="3 or fewer left" value={String(stats.lowStock)} />
        <StatCard
          label="CATALOGUE VALUE"
          subtext="Price × qty"
          value={formatPrice(stats.catalogueValue)}
        />
      </section>

      <div className="mt-6 grid grid-cols-2 rounded-lg border border-border bg-surface p-1 lg:hidden">
        <button
          aria-pressed={activeTab === "products"}
          className={cn(
            "h-10 rounded-md text-sm font-semibold transition",
            activeTab === "products"
              ? "bg-cream text-foreground shadow-[0_1px_4px_oklch(11%_0.01_50_/_0.08)]"
              : "text-stone",
          )}
          onClick={() => setActiveTab("products")}
          type="button"
        >
          My Products
        </button>
        <button
          aria-pressed={activeTab === "add"}
          className={cn(
            "h-10 rounded-md text-sm font-semibold transition",
            activeTab === "add"
              ? "bg-cream text-foreground shadow-[0_1px_4px_oklch(11%_0.01_50_/_0.08)]"
              : "text-stone",
          )}
          onClick={() => setActiveTab("add")}
          type="button"
        >
          Add Product
        </button>
      </div>

      <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className={cn("overflow-hidden", activeTab === "products" ? "block" : "hidden", "lg:block")}>
          <div className="flex items-center justify-between gap-4 border-b border-border bg-bone-deep px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-base font-extrabold uppercase tracking-normal text-foreground">
                My products
              </h2>
              <p className="mt-1 text-xs text-stone">{dashboard.products.length} total</p>
            </div>
            <Link
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-foreground transition hover:border-stone hover:bg-cream"
              href="/"
            >
              View catalogue
            </Link>
          </div>

          <ProductList
            deletingId={deletingId}
            error={dashboard.error}
            loading={dashboard.loading}
            onDelete={deleteProduct}
            products={dashboard.products}
          />
        </Card>

        <Card
          className={cn(
            "overflow-hidden lg:sticky lg:top-24",
            activeTab === "add" ? "block" : "hidden",
            "lg:block",
          )}
        >
          <div className="border-b border-border bg-bone-deep px-5 py-4">
            <h2 className="font-display text-base font-extrabold uppercase tracking-normal text-foreground">
              Add product
            </h2>
          </div>

          <form className="grid gap-4 p-5" noValidate onSubmit={handleSubmit(onSubmit)}>
            <input type="hidden" {...register("imageUrl")} />

            <Field label="Product name" error={errors.name?.message}>
              <Input
                invalid={Boolean(errors.name)}
                placeholder="e.g. Heritage Polo"
                {...register("name", {
                  required: "Product name is required.",
                  maxLength: {
                    value: 120,
                    message: "Name must be 120 characters or less.",
                  },
                })}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <Field label="Type" error={errors.type?.message}>
                <SelectField
                  invalid={Boolean(errors.type)}
                  {...register("type", { required: "Type is required." })}
                >
                  <option value="">Select type</option>
                  {TYPE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SelectField>
              </Field>

              <Field label="Gender" error={errors.gender?.message}>
                <SelectField
                  invalid={Boolean(errors.gender)}
                  {...register("gender", { required: "Gender is required." })}
                >
                  <option value="">Select gender</option>
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SelectField>
              </Field>
            </div>

            <Field label="Colour" error={errors.colour?.message}>
              <SelectField
                invalid={Boolean(errors.colour)}
                {...register("colour", { required: "Colour is required." })}
              >
                <option value="">Select colour</option>
                {COLOUR_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </SelectField>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price (₹)" error={errors.price?.message}>
                <Input
                  invalid={Boolean(errors.price)}
                  min={1}
                  placeholder="750"
                  type="number"
                  {...register("price", {
                    required: "Price is required.",
                    min: {
                      value: 1,
                      message: "Price must be greater than 0.",
                    },
                    valueAsNumber: true,
                  })}
                />
              </Field>

              <Field label="Quantity" error={errors.quantity?.message}>
                <Input
                  invalid={Boolean(errors.quantity)}
                  min={0}
                  placeholder="2"
                  type="number"
                  {...register("quantity", {
                    required: "Quantity is required.",
                    min: {
                      value: 0,
                      message: "Quantity cannot be negative.",
                    },
                    valueAsNumber: true,
                  })}
                />
              </Field>
            </div>

            <Field label="Description" error={errors.description?.message}>
              <TextAreaField
                invalid={Boolean(errors.description)}
                placeholder="Short product description."
                {...register("description", {
                  required: "Description is required.",
                  maxLength: {
                    value: 2000,
                    message: "Description must be 2000 characters or less.",
                  },
                })}
              />
            </Field>

            {formError ? (
              <p className="rounded-md border border-destructive/20 bg-destructive-soft px-4 py-3 text-sm font-semibold text-destructive">
                {formError}
              </p>
            ) : null}

            {formMessage ? (
              <p className="rounded-md border border-ochre/40 bg-ochre-light px-4 py-3 text-sm font-semibold text-ochre-dark">
                {formMessage}
              </p>
            ) : null}

            <Button disabled={isSubmitting} size="lg" type="submit">
              {isSubmitting ? "Adding product..." : "Add product"}
            </Button>
          </form>
        </Card>
      </section>
    </Container>
  );
}

function StatCard({ label, subtext, value }: { label: string; subtext?: string; value: string }) {
  return (
    <Card className="min-h-28 p-4 sm:p-5">
      <p className="text-[11px] font-semibold uppercase tracking-normal text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold leading-none text-foreground sm:text-4xl">
        {value}
      </p>
      {subtext ? <p className="mt-2 text-xs text-stone">{subtext}</p> : null}
    </Card>
  );
}

function ProductList({
  deletingId,
  error,
  loading,
  onDelete,
  products,
}: {
  deletingId: string | null;
  error: string | null;
  loading: boolean;
  onDelete: (product: Product) => Promise<void>;
  products: Product[];
}) {
  if (loading) {
    return (
      <div className="grid gap-3 p-5 sm:p-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton className="h-28" key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 sm:p-6">
        <EmptyState description={error} title="Could not load your products." />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="p-5 sm:p-6">
        <EmptyState
          description="Add the first tee from the form and it will appear in this dashboard."
          title="No products added yet."
        />
      </div>
    );
  }

  return (
    <div className="divide-y divide-border px-5 sm:px-6">
      {products.map((product) => (
        <article
          className="grid grid-cols-[56px_minmax(0,1fr)] gap-3 py-4 sm:grid-cols-[56px_minmax(0,1fr)_auto_auto] sm:items-center sm:gap-4"
          key={product.id}
        >
          <div className="h-14 w-14 overflow-hidden rounded-md">
            <ProductImage className="h-full rounded-none" product={product} variant="image" />
          </div>
          <div className="min-w-0">
            <Link
              className="block truncate font-display text-xl font-extrabold leading-tight text-foreground transition hover:text-ochre-dark"
              href={`/products/${product.id}?from=${encodeURIComponent("/dashboard")}`}
            >
              {product.name}
            </Link>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge>{product.type}</Badge>
              <Badge>{product.gender}</Badge>
              <Badge tone="accent">{product.colour}</Badge>
            </div>
          </div>
          <div className="col-start-2 text-left sm:col-start-auto sm:text-right">
            <p className="text-sm font-semibold text-foreground">{formatPrice(product.price)}</p>
            <p
              className={cn(
                "mt-1 text-xs",
                product.quantity > 0 && product.quantity <= 3
                  ? "font-semibold text-ochre-dark"
                  : "text-stone",
              )}
            >
              {product.quantity === 0 ? "Out of stock" : `${product.quantity} in stock`}
            </p>
          </div>
          <Button
            className="col-span-2 w-full sm:col-span-1 sm:w-auto"
            disabled={deletingId === product.id}
            onClick={() => void onDelete(product)}
            variant="destructive"
          >
            {deletingId === product.id ? "Deleting..." : "Delete"}
          </Button>
        </article>
      ))}
    </div>
  );
}
