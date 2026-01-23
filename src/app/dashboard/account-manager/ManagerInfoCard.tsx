
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Phone } from "lucide-react";

export default function ManagerInfoCard({ manager }: { manager: any }) {
  return (
    <Card className="bg-card/50 border-border/50 rounded-2xl overflow-hidden">
      <CardContent className="p-6 flex flex-col items-center text-center">
        <img
          src={manager.photoUrl || "/public/placeholder.png"}
          alt={manager.name}
          className="w-24 h-24 rounded-full object-cover border-4 border-primary/50 mb-4"
        />
        <h3 className="text-xl font-bold text-foreground">{manager.name}</h3>
        <p className="text-muted-foreground text-sm">{manager.email}</p>
        <div className="flex gap-2 mt-4">
          <Button variant="outline" size="icon">
            <Mail className="w-5 h-5" />
          </Button>
          {manager.phone && (
            <Button variant="outline" size="icon">
              <Phone className="w-5 h-5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
