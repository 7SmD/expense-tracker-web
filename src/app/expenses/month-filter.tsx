"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Category } from "../../lib/serverApi";

const months = [
  ["01", "January"],
  ["02", "February"],
  ["03", "March"],
  ["04", "April"],
  ["05", "May"],
  ["06", "June"],
  ["07", "July"],
  ["08", "August"],
  ["09", "September"],
  ["10", "October"],
  ["11", "November"],
  ["12", "December"],
] as const;

export default function MonthFilter({
  categories,
  categoryId,
  currentYear,
  month: initialMonth,
}: {
  categories: Category[];
  categoryId?: number;
  currentYear: number;
  month?: string;
}) {
  const router = useRouter();
  const [month, setMonth] = useState(initialMonth?.slice(5) ?? "");
  const [year, setYear] = useState(initialMonth?.slice(0, 4) ?? "");
  const [selectedCategory, setSelectedCategory] = useState(
    categoryId === undefined ? "" : String(categoryId),
  );
  const [dateError, setDateError] = useState(false);

  const years = Array.from(
    { length: currentYear + 5 - 1970 + 1 },
    (_, index) => String(currentYear + 5 - index),
  );
  if (year && !years.includes(year)) {
    years.push(year);
    years.sort((left, right) => Number(right) - Number(left));
  }

  function onDateChange(nextMonth: string, nextYear: string) {
    setMonth(nextMonth);
    setYear(nextYear);
    setDateError(Boolean(nextMonth) !== Boolean(nextYear));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (Boolean(month) !== Boolean(year)) {
      setDateError(true);
      return;
    }

    const params = new URLSearchParams();
    if (month && year) {
      params.set("month", `${year}-${month}`);
    }
    if (selectedCategory) {
      params.set("categoryId", selectedCategory);
    }
    const query = params.toString();
    router.push(query ? `/expenses?${query}` : "/expenses");
  }

  return (
    <form className="filter-form" onSubmit={onSubmit}>
      <label className="filter-field">
        Month
        <select
          onChange={(event) => onDateChange(event.target.value, year)}
          value={month}
        >
          <option value="">Select month</option>
          {months.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="filter-field">
        Year
        <select
          onChange={(event) => onDateChange(month, event.target.value)}
          value={year}
        >
          <option value="">Select year</option>
          {years.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <label className="filter-field">
        Category
        <select
          onChange={(event) => setSelectedCategory(event.target.value)}
          value={selectedCategory}
        >
          <option value="">All categories</option>
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <button className="button button-secondary" type="submit">
        Apply filters
      </button>
      <Link className="text-link" href="/expenses">
        Clear
      </Link>
      {dateError && (
        <p className="filter-error" role="alert">
          Select both a month and year, or clear both to see all dates.
        </p>
      )}
    </form>
  );
}
