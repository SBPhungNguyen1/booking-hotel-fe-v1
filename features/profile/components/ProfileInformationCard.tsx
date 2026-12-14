"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProfileInformationCardProps {
  items: { label: string; value: string; icon?: React.ElementType }[];
}

export function ProfileInformationCard({
  items,
}: ProfileInformationCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal information</CardTitle>
      </CardHeader>
      <CardContent className="py-4 space-y-3">
        <dl className="grid gap-3">
          {items.map((item) => (
            <div
              key={item.label}
              className="grid grid-cols-1 md:grid-cols-12 gap-x-4 gap-y-1.5 items-baseline"
            >
              <dt className="md:col-span-3 text-sm font-medium text-muted-foreground">
                {item.icon ? (
                  <span className="flex items-center gap-2">
                    <item.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                    {item.label}
                  </span>
                ) : (
                  item.label
                )}
              </dt>
              <dd className="md:col-span-9 text-sm">{item.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
