import type { Page } from "@/lib/api/types";
import { Button } from "./button";

export function Pagination({ page, onPageChange }: { page: Page<unknown>; onPageChange: (page: number) => void }) {
  if (page.totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3">
      <Button variant="secondary" size="sm" disabled={page.first} onClick={() => onPageChange(page.number - 1)}>
        Previous
      </Button>
      <span className="text-sm text-muted">
        Page {page.number + 1} of {page.totalPages}
      </span>
      <Button variant="secondary" size="sm" disabled={page.last} onClick={() => onPageChange(page.number + 1)}>
        Next
      </Button>
    </nav>
  );
}
