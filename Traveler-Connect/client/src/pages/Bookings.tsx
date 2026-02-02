import { useBookings } from "@/hooks/use-bookings";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, MapPin, Plane, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { useDestinations } from "@/hooks/use-destinations";

export default function Bookings() {
  const { user, isLoading: isLoadingAuth } = useAuth();
  const { data: bookings, isLoading: isLoadingBookings } = useBookings();
  const { data: destinations } = useDestinations();

  if (isLoadingAuth || isLoadingBookings) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    window.location.href = "/api/login";
    return null;
  }

  const getDestination = (id: number) => destinations?.find(d => d.id === id);

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-display font-bold mb-2">My Trips</h1>
        <p className="text-muted-foreground mb-8">Manage your upcoming adventures and past journeys.</p>

        {bookings && bookings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => {
              const dest = getDestination(booking.destinationId);
              if (!dest) return null;

              return (
                <Card key={booking.id} className="overflow-hidden shadow-lg hover:shadow-xl transition-all border-none">
                  <div className="relative h-48">
                    <img 
                      src={dest.imageUrl} 
                      alt={dest.name} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 right-4">
                      <Badge className={booking.status === 'confirmed' ? "bg-green-500" : "bg-destructive"}>
                        {booking.status}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="font-display text-xl">{dest.name}</CardTitle>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3 mr-1" />
                      {dest.location}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">
                          {format(new Date(booking.startDate), "MMM d")} - {format(new Date(booking.endDate), "MMM d, yyyy")}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Total Price</span>
                      <span className="font-bold text-lg">${booking.totalPrice}</span>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline" className="w-full">
                      View Details
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-card rounded-3xl border border-dashed">
            <div className="h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
              <Plane className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold font-display mb-2">No trips booked yet</h2>
            <p className="text-muted-foreground mb-8 max-w-md text-center">
              Time to start planning your next adventure! Browse our destinations and book your dream vacation.
            </p>
            <Button size="lg" onClick={() => window.location.href = "/explore"}>
              Explore Destinations <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
