import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";

export default async function ClinicCatalogPage() {
  await requireRole("clinic_user");
  const supabase = await createClient();

  const { data: products } = await supabase
    .from("products")
    .select("id, name, description, category, price_cents, image_url")
    .eq("is_active", true)
    .order("category")
    .order("name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Catalog</h1>
        <p className="text-muted-foreground">
          Products available from your assigned rep.
        </p>
      </div>

      {products && products.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id}>
              <CardHeader>
                <CardTitle className="text-lg">{product.name}</CardTitle>
                {product.category ? (
                  <CardDescription>{product.category}</CardDescription>
                ) : null}
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {product.description ?? "No description."}
                </p>
                <p className="mt-4 font-semibold">
                  {formatCurrency(product.price_cents)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
          No products available in your catalog yet.
        </div>
      )}
    </div>
  );
}
