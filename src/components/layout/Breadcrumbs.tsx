import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#6B7280]">
      <Link to="/" className="hover:text-[#101828]">
        Home
      </Link>
      {items.map((item, idx) => (
        <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-[#6B7280]/60" />
          {item.to && idx < items.length - 1 ? (
            <Link to={item.to} className="hover:text-[#101828]">
              {item.label}
            </Link>
          ) : (
            <span className="text-[#101828]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
