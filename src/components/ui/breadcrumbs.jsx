"use client";

import * as React from "react";
import { HiChevronRight } from "react-icons/hi2";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Usage:
 * <Breadcrumbs
 *   items={[
 *     { label: "Home", href: "/" },
 *     { label: "Section", href: "/section" },
 *     { label: "Subsection" }
 *   ]}
 *   className="mb-4"
 * />
 */

const Breadcrumbs = React.forwardRef(({ items = [], className, ...props }, ref) => (
    <nav
        ref={ref}
        className={cn("flex items-center text-sm text-muted-foreground", className)}
        aria-label="Breadcrumb"
        {...props}
    >
        {items.map((item, idx) => (
            <span key={idx} className="flex items-center">
                {item.href ? (
                    <Link href={item.href} className="hover:underline text-blue-950">
                        {item.label}
                    </Link>
                ) : (
                    <span className="font-semibold text-gray-900">{item.label}</span>
                )}
                {idx < items.length - 1 && (
                    <HiChevronRight className="mx-2 h-4 w-4 text-gray-400" />
                )}
            </span>
        ))}
    </nav>
));

Breadcrumbs.displayName = "Breadcrumbs";

export { Breadcrumbs };