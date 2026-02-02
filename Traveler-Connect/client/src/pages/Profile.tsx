import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Calendar, MapPin, Plane, Loader2, Star, MessageSquare } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useBookings } from "@/hooks/use-bookings";
import { useDestinations } from "@/hooks/use-destinations";
import { useMyReviews } from "@/hooks/use-my-reviews";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function Profile() {
  const { user } = useAuth();
  const { data: bookings, isLoading: isLoadingBookings } = useBookings();
  const { data: myReviews, isLoading: isLoadingReviews } = useMyReviews();
  const { data: destinations } = useDestinations();

  if (!user) return null;

  const getDestination = (id: number) => destinations?.find(d => d.id === id);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pb-20">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Profile Card */}
          <Card className="overflow-hidden border-white/10 bg-white/5 backdrop-blur-sm">
            <div className="h-32 bg-gradient-to-r from-primary to-accent" />
            <div className="px-6 pb-6">
              <div className="relative -mt-12 mb-4">
                <Avatar className="h-24 w-24 border-4 border-background ring-2 ring-primary/20">
                  <AvatarImage src={user.profileImageUrl || undefined} />
                  <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                    {user.firstName?.slice(0, 2).toUpperCase() || user.email?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>

              <div className="space-y-6">
                <div>
                  <h1 className="text-2xl font-bold">
                    {user.firstName} {user.lastName}
                  </h1>
                  <p className="text-muted-foreground">{user.email}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 rounded-md bg-primary/10 text-primary">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-muted-foreground">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 rounded-md bg-primary/10 text-primary">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">Member Since</p>
                      <p className="text-muted-foreground">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Bookings Section */}
          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Plane className="h-6 w-6 text-primary" />
              My Bookings
            </h2>
            
            {isLoadingBookings ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : bookings && bookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookings.map((booking) => {
                  const dest = getDestination(booking.destinationId);
                  return (
                    <Card key={booking.id} className="overflow-hidden border-white/10 bg-white/5">
                      <div className="flex gap-4 p-4">
                        {dest && (
                          <img 
                            src={dest.imageUrl} 
                            alt={dest.name} 
                            className="h-24 w-24 object-cover rounded-md"
                          />
                        )}
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-start">
                            <h3 className="font-bold truncate max-w-[150px]">{dest?.name || "Destination"}</h3>
                            <Badge variant={booking.status === 'confirmed' ? "default" : "destructive"}>
                              {booking.status}
                            </Badge>
                          </div>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3 mr-1" />
                            {format(new Date(booking.startDate), "MMM d")} - {format(new Date(booking.endDate), "MMM d, yyyy")}
                          </div>
                          <div className="text-sm font-bold mt-2">
                            ${booking.totalPrice}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="p-8 text-center border-dashed border-white/10 bg-transparent">
                <p className="text-muted-foreground">No bookings found.</p>
              </Card>
            )}
          </section>

          {/* Reviews Section */}
          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Star className="h-6 w-6 text-yellow-500" />
              My Reviews & Ratings
            </h2>

            {isLoadingReviews ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : myReviews && myReviews.length > 0 ? (
              <div className="space-y-4">
                {myReviews.map((review: any) => {
                  const dest = getDestination(review.destinationId);
                  return (
                    <Card key={review.id} className="border-white/10 bg-white/5">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          {dest && (
                            <img 
                              src={dest.imageUrl} 
                              alt={dest.name} 
                              className="h-16 w-16 object-cover rounded-md flex-shrink-0"
                            />
                          )}
                          <div className="flex-1 space-y-2">
                            <div className="flex justify-between items-center">
                              <h3 className="font-bold">{dest?.name || "Destination"}</h3>
                              <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star 
                                    key={i} 
                                    className={`h-3 w-3 ${i < review.rating ? "fill-yellow-500 text-yellow-500" : "text-muted"}`} 
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-sm italic text-muted-foreground">"{review.comment}"</p>
                            <p className="text-[10px] text-muted-foreground">
                              Reviewed on {format(new Date(review.createdAt), "PPP")}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="p-8 text-center border-dashed border-white/10 bg-transparent">
                <div className="flex flex-col items-center gap-2">
                  <MessageSquare className="h-8 w-8 text-muted-foreground/50" />
                  <p className="text-muted-foreground">You haven't shared any reviews yet.</p>
                </div>
              </Card>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
