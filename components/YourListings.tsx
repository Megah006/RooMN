import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { supabase } from "../lib/supabase";
import type { Listing } from "../types/Listing";

type Props = {
  listings: Listing[];
  userId: string;
  onDelete: (id: string) => void;
};

export default function YourListings({ listings, userId, onDelete }: Props) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter listings by user_id (from DB) or postedBy (from type)
  const userListings = listings.filter((l: any) => 
    l.user_id === userId || l.postedBy === userId
  );

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this listing? This cannot be undone.")) {
      return;
    }

    setDeletingId(id);
    try {
      // Get auth token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error("Not authenticated");
      }

      const response = await fetch(`/api/listing/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete listing");
      }

      onDelete(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete listing");
    } finally {
      setDeletingId(null);
    }
  }

  if (userListings.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">Your Listings</h2>
        <p className="text-muted-foreground">
          You haven't posted any listings yet. Click "Post a listing" to get started!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Your Listings</h2>
        <p className="text-sm text-muted-foreground">
          {userListings.length} active {userListings.length === 1 ? "listing" : "listings"}
        </p>
      </div>

      <div className="space-y-4">
        {userListings.map((listing) => (
          <div
            key={listing.id}
            className="flex flex-col md:flex-row gap-4 p-4 rounded-2xl border bg-muted/30 hover:shadow-lg transition-shadow"
          >
            {/* Image */}
            <div className="flex-shrink-0 w-full md:w-48 h-32 rounded-lg overflow-hidden bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={listing.images?.[0] || "https://images.unsplash.com/photo-1560185008-b033106af2b9"}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Content */}
            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg">{listing.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {listing.campus} · {listing.roomType} · ${listing.rent}/mo
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2">
                {listing.description}
              </p>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Posted {new Date((listing as any).created_at || listing.postedAt).toLocaleDateString()}</span>
                {listing.images && listing.images.length > 0 && (
                  <>
                    <span>·</span>
                    <span>{listing.images.length} {listing.images.length === 1 ? "photo" : "photos"}</span>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex md:flex-col gap-2 md:justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.href = `/listing/${listing.id}`}
                className="flex-1 md:flex-none"
              >
                View
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDelete(listing.id)}
                disabled={deletingId === listing.id}
                className="flex-1 md:flex-none"
              >
                {deletingId === listing.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
