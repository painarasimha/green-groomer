"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addDays, subDays, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toDateKey, formatDateLong } from "@/lib/format";

/** Date navigator for the admin dashboard — prev/next day + jump to any date. */
export function AdminDateNav({ date }: { date: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const current = parseISO(date);

  function go(d: Date) {
    router.push(`/admin?date=${toDateKey(d)}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous day"
        onClick={() => go(subDays(current, 1))}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              className="min-w-[210px] justify-start gap-2 font-medium"
            />
          }
        >
          <CalendarDays className="h-4 w-4 text-primary" />
          {formatDateLong(date)}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={current}
            defaultMonth={current}
            onSelect={(d) => {
              if (d) {
                setOpen(false);
                go(d);
              }
            }}
            className="rounded-2xl p-3"
          />
        </PopoverContent>
      </Popover>

      <Button
        variant="outline"
        size="icon"
        aria-label="Next day"
        onClick={() => go(addDays(current, 1))}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      <Button variant="ghost" onClick={() => router.push("/admin")}>
        Today
      </Button>
    </div>
  );
}
