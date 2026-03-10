import Link from "next/link";
import { Card, CardContent } from "../ui/card";
import Pill from "../common/Pill";
import { Heart, MapPin, Calendar, Home, Zap, CheckCircle2, PawPrint } from "lucide-react";
import type { Listing } from "../../types/Listing";

type Props = {
  listing: Listing;
  saved: string[];
  onToggleSave: (id: string) => void;
};

export default function ListingCard({ listing: l, saved, onToggleSave }: Props) {
  const isSaved = saved.includes(l.id);

  return (
    <Card className="flex flex-col overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-shadow group bg-card">
      <Link href={`/listing/${l.id}`} className="block">
        {/* Image Section */}
        <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={l.images?.[0] || "https://images.unsplash.com/photo-1560185008-b033106af2b9"}
            alt={l.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
          
          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          {/* Heart Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleSave(l.id);
            }}
            className={`absolute top-3 right-3 rounded-full p-2.5 backdrop-blur-md transition-all ${
              isSaved 
                ? "bg-red-600 text-white shadow-lg scale-110" 
                : "bg-white/90 text-gray-700 hover:bg-white hover:scale-110"
            }`}
            aria-label={isSaved ? "unsave listing" : "save listing"}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          {/* Price Badge */}
          <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-lg">
            <span className="text-lg font-bold text-gray-900">${l.rent}</span>
            <span className="text-sm text-gray-600">/mo</span>
          </div>
        </div>

        {/* Content Section */}
        <CardContent className="p-4 space-y-3">
          {/* Title & Room Type */}
          <div className="space-y-1">
            <h3 className="font-semibold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {l.title}
            </h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Home className="w-3.5 h-3.5" />
              <span>{l.roomType}</span>
            </div>
          </div>

          {/* Location & Date */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{l.campus}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{new Date(l.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {l.description}
          </p>

          {/* Amenities */}
          {(l.utilitiesIncluded || l.furnished || l.pets) && (
            <div className="flex items-center gap-2 pt-1">
              {l.utilitiesIncluded && (
                <div className="flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-md">
                  <Zap className="w-3 h-3" />
                  <span>Utilities</span>
                </div>
              )}
              {l.furnished && (
                <div className="flex items-center gap-1 text-xs text-blue-700 bg-blue-50 px-2 py-1 rounded-md">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Furnished</span>
                </div>
              )}
              {l.pets && (
                <div className="flex items-center gap-1 text-xs text-purple-700 bg-purple-50 px-2 py-1 rounded-md">
                  <PawPrint className="w-3 h-3" />
                  <span>Pets OK</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Link>
    </Card>
  );
}
