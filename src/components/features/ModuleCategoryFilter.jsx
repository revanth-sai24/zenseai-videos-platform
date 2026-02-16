"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getCategories } from "@/lib/zenseai-modules-data";

export default function ModuleCategoryFilter({ selectedCategory, onCategoryChange }) {
  const categories = getCategories();

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="category-filter" className="text-sm font-medium text-muted-foreground whitespace-nowrap">
        Filter by:
      </label>
      <Select value={selectedCategory} onValueChange={onCategoryChange}>
        <SelectTrigger className="w-[280px] bg-white border-gray-300">
          <SelectValue placeholder="Select a category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Modules</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
