import React from 'react';
import { ChevronRight } from 'lucide-react';
import AppLink from './AppLink';

/**
 * Accessible breadcrumb trail matching BreadcrumbList structured data 1:1.
 */
export default function Breadcrumbs({ items = [], navigate, className = '' }) {
  if (!items || items.length < 2) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`text-xs font-mono text-slate-400 ${className}`}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.path} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              )}
              {isLast ? (
                <span aria-current="page" className="text-[#82313B] font-semibold">
                  {item.name}
                </span>
              ) : (
                <AppLink
                  to={item.path}
                  navigate={navigate}
                  className="hover:text-[#82313B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93404A] rounded inline-flex items-center min-h-[40px] sm:min-h-0"
                >
                  {item.name}
                </AppLink>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
