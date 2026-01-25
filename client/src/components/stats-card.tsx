import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon?: LucideIcon;
  description?: string;
}

export function StatsCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  description,
}: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`text-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>
          {value}
        </div>
        {(change || description) && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
            {change && (
              <>
                {changeType === "positive" && (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                )}
                {changeType === "negative" && (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <span
                  className={
                    changeType === "positive"
                      ? "text-green-500"
                      : changeType === "negative"
                      ? "text-red-500"
                      : ""
                  }
                >
                  {change}
                </span>
              </>
            )}
            {description && <span>{description}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
