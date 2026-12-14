"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProfileFormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function ProfileFormSection({
  title,
  description,
  children,
}: ProfileFormSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
