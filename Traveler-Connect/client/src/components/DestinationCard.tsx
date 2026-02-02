import { Destination } from "@shared/schema";
import { Link } from "wouter";
import { MapPin, Star, ArrowRight } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DestinationCardProps {
  destination: Destination;
}

export function DestinationCard({ destination }: DestinationCardProps) {
  return (
    <Link href={`/destinations/${destination.id}`}>
      <div className="group cursor-pointer h-full" data-testid={`card-destination-${destination.id}`}>
        <Card className="h-full overflow-hidden border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white">
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={destination.imageUrl}
              alt={destination.name}
              className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute top-4 right-4">
              <Badge className="bg-white/90 text-foreground backdrop-blur-sm font-semibold shadow-sm hover:bg-white">
                ${destination.pricePerNight}/night
              </Badge>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
            <div className="absolute bottom-4 left-4 text-white">
              <div className="flex items-center gap-1 text-sm font-medium mb-1 opacity-90">
                <MapPin className="h-3 w-3" />
                {destination.location}
              </div>
            </div>
          </div>
          
          <CardContent className="p-5">
            <h3 className="font-display text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-1">
              {destination.name}
            </h3>
            <p className="text-muted-foreground text-sm line-clamp-2">
              {destination.description}
            </p>
          </CardContent>
          
          <CardFooter className="p-5 pt-0 flex justify-between items-center text-sm font-medium text-primary">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-secondary text-secondary" />
              <span className="text-foreground">4.8 (120)</span>
            </span>
            <div className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              Details
              <ArrowRight className="h-4 w-4" />
            </div>
          </CardFooter>
        </Card>
      </div>
    </Link>
  );
}
