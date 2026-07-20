import { HrSubnav, ReviewsTable } from "@/components/hr/tables";
import { reviews } from "@/lib/mock-data";

export default function ReviewsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Reviews</h1>
        <p className="text-sm text-muted-foreground">Performance review cycle tracking.</p>
      </div>
      <HrSubnav />
      <ReviewsTable data={reviews} />
    </div>
  );
}
