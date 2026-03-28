"use client";

import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  title: string;
  duration: string;
  description: string;
  icon: React.ReactNode;
  selected: boolean;
  onClick: () => void;
}

export function ServiceCard({
  title,
  duration,
  description,
  icon,
  selected,
  onClick,
}: ServiceCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex flex-col gap-3 p-6 rounded-xl border-2 text-left w-full transition-colors",
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/50 hover:bg-muted/50"
      )}
    >
      {selected && (
        <CheckCircle2 className="absolute top-4 right-4 size-5 text-primary" />
      )}
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex items-center justify-center size-12 rounded-lg",
            selected ? "bg-primary text-primary-foreground" : "bg-muted"
          )}
        >
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-base">{title}</h3>
          <p className="text-sm text-muted-foreground">{duration}</p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </button>
  );
}
