import { useDestinations } from "@/hooks/use-destinations";
import { DestinationCard } from "@/components/DestinationCard";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Map, Calendar, Loader2 } from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function Home() {
  const { data: destinations, isLoading } = useDestinations();
  const [search, setSearch] = useState("");
  const [date, setDate] = useState<{ from: Date; to: Date | undefined }>({
    from: new Date(),
    to: undefined,
  });

  const filteredDestinations = destinations?.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      {/* Hero Section */}
      <div className="relative h-[600px] w-full overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2073&auto=format&fit=crop"
          alt="Hero"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-black/40 to-black/30" />
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 drop-shadow-lg tracking-tight">
            Discover Your Next<br />
            <span className="text-secondary">Adventure</span>
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mb-10 font-medium drop-shadow-md">
            Explore breathtaking destinations, hidden gems, and unforgettable experiences around the globe.
          </p>

          <div className="w-full max-w-3xl bg-white/95 backdrop-blur-md p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2">
            <div className="flex-1 relative">
              <Map className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Where do you want to go?" 
                className="pl-10 h-12 text-base border-transparent bg-transparent focus-visible:ring-0"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="h-px md:h-12 w-full md:w-px bg-border" />
            <div className="flex-1 relative">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start text-left font-normal pl-10 h-12 text-base border-transparent bg-transparent hover:bg-accent/10",
                      !date?.from && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "LLL dd")} - {format(date.to, "LLL dd")}
                        </>
                      ) : (
                        format(date.from, "LLL dd")
                      )
                    ) : (
                      <span>When are you traveling?</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 z-[100]" align="start">
                  <CalendarComponent
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={(range: any) => setDate(range)}
                    numberOfMonths={2}
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <Button size="lg" className="h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 font-semibold text-lg shadow-lg shadow-primary/20">
              <Search className="mr-2 h-5 w-5" />
              Search
            </Button>
          </div>
        </div>
      </div>

      {/* Destinations Grid */}
      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold font-display text-white drop-shadow-md mb-2">Popular Destinations</h2>
            <p className="text-white/80 drop-shadow-sm font-medium">Curated selection of the world's most beautiful places</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20 bg-card/50 rounded-3xl backdrop-blur-sm">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDestinations?.map((destination) => (
              <DestinationCard key={destination.id} destination={destination} />
            ))}
          </div>
        )}
        
        {filteredDestinations?.length === 0 && (
          <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border">
            <Map className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold mb-2">No destinations found</h3>
            <p className="text-muted-foreground">Try searching for a different location.</p>
          </div>
        )}
      </div>
    </div>
  );
}
