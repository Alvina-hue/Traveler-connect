import { useDestination, useReviews, useCreateReview } from "@/hooks/use-destinations";
import { useCreateBooking } from "@/hooks/use-bookings";
import { useAuth } from "@/hooks/use-auth";
import { useRoute, useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { MapView } from "@/components/MapView";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  MapPin,
  Star,
  Calendar,
  DollarSign,
  Loader2,
  Users,
  CheckCircle2,
  Image as ImageIcon
} from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";

export default function DestinationDetail() {
  const [, params] = useRoute("/destinations/:id");
  const id = parseInt(params?.id || "0");
  const { data: destination, isLoading: isLoadingDest } = useDestination(id);
  const { data: reviews, isLoading: isLoadingReviews } = useReviews(id);
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [date, setDate] = useState<{ from: Date; to: Date | undefined }>({
    from: new Date(),
    to: undefined,
  });
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const createBooking = useCreateBooking();

  // Review State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const createReview = useCreateReview();

  if (isLoadingDest || !destination) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const handleBooking = async () => {
    if (!user) {
      toast({ title: "Authentication required", description: "Please login to book a trip", variant: "destructive" });
      setTimeout(() => window.location.href = "/api/login", 1000);
      return;
    }
    if (!date.from || !date.to) {
      toast({ title: "Select dates", description: "Please select check-in and check-out dates", variant: "destructive" });
      return;
    }

    try {
      const totalDays = date.from && date.to ? differenceInDays(date.to, date.from) : 0;
      // Add $50 service fee to total price
      const basePrice = totalDays * destination.pricePerNight;
      const finalPrice = basePrice + 50;

      await createBooking.mutateAsync({
        destinationId: destination.id,
        startDate: format(date.from, 'yyyy-MM-dd'),
        endDate: format(date.to, 'yyyy-MM-dd'),
        totalPrice: finalPrice,
      });
      toast({ title: "Success!", description: "Your trip has been booked successfully." });
      setIsBookingOpen(false);
      setLocation("/bookings");
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
    }
  };

  const handleReviewSubmit = async () => {
    if (!user) {
      toast({ title: "Authentication required", description: "Please login to write a review", variant: "destructive" });
      return;
    }
    if (!comment.trim()) return;

    try {
      await createReview.mutateAsync({
        destinationId: destination.id,
        rating,
        comment,
      });
      setComment("");
      setRating(5);
      toast({ title: "Review posted", description: "Thanks for your feedback!" });
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
    }
  };

  const totalDays = date.from && date.to ? differenceInDays(date.to, date.from) : 0;
  const totalPrice = totalDays * destination.pricePerNight;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      {/* Hero Image */}
      <div className="relative h-[60vh] w-full">
        <img
          src={destination.imageUrl}
          alt={destination.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 pb-12">
          <Badge className="mb-4 bg-secondary text-secondary-foreground hover:bg-secondary/90 text-sm font-bold uppercase tracking-wide">
            {destination.location}
          </Badge>
          <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground mb-4 drop-shadow-sm">
            {destination.name}
          </h1>
          <div className="flex items-center gap-6 text-lg">
            <div className="flex items-center gap-1 text-primary font-bold">
              <Star className="h-5 w-5 fill-primary" />
              4.8 <span className="text-muted-foreground font-normal ml-1">(120 reviews)</span>
            </div>
            <div className="flex items-center gap-1 font-semibold">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              {destination.location}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Content */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold font-display mb-4">About this destination</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {destination.description}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold font-display mb-4">What this place offers</h2>
            <div className="grid grid-cols-2 gap-4">
              {['Scenic Views', 'Guided Tours', 'Local Cuisine', 'Hiking Trails'].map((item) => (
                <div key={item} className="flex items-center gap-3 p-4 rounded-xl bg-card border shadow-sm">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="relative z-0">
            <h2 className="text-2xl font-bold font-display mb-6">Location</h2>
            <div className="h-[400px] w-full">
              <MapView 
                lat={destination.lat} 
                lng={destination.lng} 
                popupText={destination.name} 
                className="h-full rounded-2xl shadow-lg border-2 border-primary/10"
              />
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold font-display">Reviews</h2>
              <Button variant="outline" className="gap-2">
                Write a review <Star className="h-4 w-4" />
              </Button>
            </div>

            {/* Review Form */}
            {user && (
              <div className="bg-card border rounded-2xl p-6 mb-8 shadow-sm">
                <h3 className="font-semibold mb-4">Share your experience</h3>
                <div className="space-y-4">
                  <div className="flex gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button 
                        key={s} 
                        type="button"
                        onClick={() => setRating(s)}
                        className="focus:outline-none transition-transform hover:scale-110"
                      >
                        <Star className={cn("h-6 w-6", s <= rating ? "fill-secondary text-secondary" : "text-muted-foreground")} />
                      </button>
                    ))}
                  </div>
                  <Textarea 
                    placeholder="Tell us about your trip..." 
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="resize-none"
                  />
                  <Button 
                    onClick={handleReviewSubmit} 
                    disabled={createReview.isPending || !comment.trim()}
                    className="w-full sm:w-auto"
                  >
                    {createReview.isPending ? "Posting..." : "Post Review"}
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-6">
              {isLoadingReviews ? (
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
              ) : reviews?.length === 0 ? (
                <p className="text-muted-foreground italic">No reviews yet. Be the first!</p>
              ) : (
                reviews?.map((review) => (
                  <div key={review.id} className="border-b border-border pb-6 last:border-0">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>U</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">User #{review.userId}</p>
                          <p className="text-xs text-muted-foreground">
                            {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Recently'}
                          </p>
                        </div>
                      </div>
                      <div className="flex text-secondary">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-muted-foreground">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Booking Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <div className="bg-card rounded-2xl border shadow-xl p-6">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <span className="text-3xl font-bold font-display">${destination.pricePerNight}</span>
                  <span className="text-muted-foreground"> / night</span>
                </div>
                <div className="flex items-center gap-1 text-sm font-medium">
                  <Star className="h-4 w-4 fill-secondary text-secondary" />
                  4.8
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 border rounded-xl bg-background">
                    <div className="text-xs text-muted-foreground uppercase font-bold mb-1">Check-in</div>
                    <div className="font-medium">
                      {date.from ? format(date.from, "MMM d, yyyy") : "Add date"}
                    </div>
                  </div>
                  <div className="p-3 border rounded-xl bg-background">
                    <div className="text-xs text-muted-foreground uppercase font-bold mb-1">Check-out</div>
                    <div className="font-medium">
                      {date.to ? format(date.to, "MMM d, yyyy") : "Add date"}
                    </div>
                  </div>
                </div>

                <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="w-full text-lg font-semibold shadow-lg shadow-primary/25">
                      Reserve Now
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Select Dates</DialogTitle>
                      <DialogDescription>
                        Pick your travel dates for {destination.name}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 flex justify-center">
                      <CalendarComponent
                        mode="range"
                        selected={date}
                        onSelect={(range: any) => setDate(range)}
                        numberOfMonths={1}
                        className="rounded-md border shadow-sm"
                        disabled={(date) => date < new Date()}
                      />
                    </div>
                    {totalDays > 0 && (
                      <div className="bg-muted/30 p-4 rounded-lg space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span>${destination.pricePerNight} x {totalDays} nights</span>
                          <span>${totalPrice}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Service fee</span>
                          <span>$50</span>
                        </div>
                        <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                          <span>Total</span>
                          <span>${totalPrice + 50}</span>
                        </div>
                      </div>
                    )}
                    <DialogFooter>
                      <Button onClick={handleBooking} disabled={createBooking.isPending || !date.from || !date.to} className="w-full">
                        {createBooking.isPending ? "Confirming..." : `Confirm Booking ($${totalDays > 0 ? totalPrice + 50 : 0})`}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="text-center text-xs text-muted-foreground">
                You won't be charged yet
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
