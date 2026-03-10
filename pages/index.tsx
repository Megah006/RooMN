
import React, { useMemo, useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import Image from "next/image";
import type { Listing } from "../types/Listing";
import { DEMO_LISTINGS, EMPTY_FORM } from "../data/demo";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { getSavedListings, toggleSaveListing } from "../lib/saved";
import LandingPage from "../components/LandingPage";
import Banner from "../components/Banner";

import ListingFilters from "../components/listings/ListingFilters"; 
import ListingsGrid from "../components/listings/ListingsGrid";    
import PostListingForm from "../components/PostForm";
import SavedListings from "../components/SavedListings";    
import YourListings from "../components/YourListings";
import ProfileForm from "../components/ProfileForm";
import ShieldIcon from "../components/common/ShieldIcon";    

console.log({
  ListingFilters,
  ListingsGrid,
  PostListingForm,
  SavedListings,
  YourListings,
  ProfileForm,
  ShieldIcon,
});

export default function IndexPage() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<"listings" | "post" | "saved" | "your-listings" | "profile">("listings");
  const [query, setQuery] = useState("");
  const [campus, setCampus] = useState("UMN");
  const [maxRent, setMaxRent] = useState<string>("");
  const [roomType, setRoomType] = useState<string>("");
  const [saved, setSaved] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [listings, setListings] = useState<Listing[]>(DEMO_LISTINGS);
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");


  function toggleSave(id: string) {
    const isSaved = saved.includes(id);
    toggleSaveListing(id, isSaved)
      .then(() => {
        setSaved((prev) =>
          isSaved ? prev.filter((sid) => sid !== id) : [...prev, id]
        );
      })
      .catch((err) => {
        console.error("Error toggling save:", err);
      });
  }

  function handleDeleteListing(id: string) {
    setListings((prev) => prev.filter((l) => l.id !== id));
  }


const filtered = useMemo(() => {
  const src = listings ?? [];
  const rentCap = maxRent ? Number(maxRent) : Number.POSITIVE_INFINITY;
  return src.filter((l) => {
    const matchesCampus = campus ? l.campus === campus : true;
    const matchesQuery = query
      ? (l.title + " " + l.description).toLowerCase().includes(query.toLowerCase())
      : true;
    const matchesRent = l.rent <= rentCap;
    const matchesType = roomType ? l.roomType === roomType : true;
    return matchesCampus && matchesQuery && matchesRent && matchesType;
  });
}, [listings, campus, query, maxRent, roomType]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      // Get auth token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error("No session - please sign in");
      }

      // Call API with auth token
      const response = await fetch("/api/listing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          campus: form.campus,          location: form.location || undefined,          startDate: form.startDate,
          endDate: form.endDate || undefined,
          roomType: form.roomType,
          rent: parseInt(form.rent as any) || 0,
          contact: form.contact,
          utilitiesIncluded: form.utilitiesIncluded,
          furnished: form.furnished,
          pets: form.pets,
          images: form.images || [],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        
        // Format validation errors nicely
        let errorMsg = "Failed to post listing";
        if (error.details) {
          const details = error.details.fieldErrors || {};
          const missingFields = Object.keys(details)
            .map(field => `${field}: ${details[field]?.[0] || "invalid"}`)
            .join(", ");
          errorMsg = missingFields || error.error || errorMsg;
        } else {
          errorMsg = error.error || errorMsg;
        }
        
        throw new Error(errorMsg);
      }

      const newListing = await response.json();
      setListings((prev) => [newListing as Listing, ...prev]);
      setSuccessMsg("Listing posted successfully!");
      setForm(EMPTY_FORM);
    } catch (err) {
      console.error("Error posting listing:", err);
      setErrorMsg(err instanceof Error ? err.message : "Failed to post listing");
    } finally {
      setSubmitting(false);
    }
  }

  // Fetch listings from DB on mount
  useEffect(() => {
    async function fetchListings() {
      try {
        const response = await fetch("/api/listing");
        if (response.ok) {
          const data = await response.json();
          setListings(data || []);
        }
      } catch (err) {
        console.error("Error fetching listings:", err);
      }
    }

    fetchListings();
  }, []);

  // Fetch saved listings when user logs in
  useEffect(() => {
    if (user) {
      getSavedListings()
        .then((savedIds) => setSaved(savedIds))
        .catch((err) => console.error("Error fetching saved listings:", err));
    } else {
      setSaved([]);
    }
  }, [user]);

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-lg text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // Show landing page if not logged in
  if (!user) {
    return <LandingPage />;
  }

return (
  <div className="min-h-screen bg-background p-4 md:p-8">
    {/* Header Banner */}
    <Banner
      user={user}
      tab={tab}
      onTabChange={setTab}
      onSignOut={() => window.location.reload()}
    />

      {/* Content */}
      <main className="max-w-6xl mx-auto mt-6">
        {tab === "listings" && (
          <section>
            <ListingFilters
              query={query}
              setQuery={setQuery}
              campus={campus}
              setCampus={setCampus}
              maxRent={maxRent}
              setMaxRent={setMaxRent}
              roomType={roomType}
              setRoomType={setRoomType}
            />

            <ListingsGrid listings={filtered} saved={saved} onToggleSave={toggleSave} />
          </section>
        )}

        {tab === "post" && (
          <section className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <PostListingForm
                form={form}
                setForm={setForm}
                onSubmit={handleSubmit}
                submitting={submitting}
                successMsg={successMsg}
                errorMsg={errorMsg}
                onDismissSuccess={() => setSuccessMsg("")}
                onDismissError={() => setErrorMsg("")}
              />
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border bg-muted/30 p-5 text-sm space-y-3">
                <div className="flex items-center gap-2 font-semibold">
                  <ShieldIcon /> Moderation & Safety
                </div>
                <p>RooMN is campus-scoped. We'll require a .edu email to post or contact. One-click reporting feeds a moderation queue.</p>
              </div>

              <div className="rounded-2xl border bg-muted/30 p-5 text-sm space-y-3">
                <div className="font-semibold">Coming Next</div>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Stripe Checkout for $5 listing fee</li>
                  <li>Saved listings persistence to database</li>
                  <li>Moderation queue for reported listings</li>
                  <li>Search ranking tuned to quality & recency</li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {tab === "saved" && (
          <section>
            <SavedListings listings={listings} saved={saved} onToggleSave={toggleSave} />
          </section>
        )}

        {tab === "your-listings" && (
          <section>
            <YourListings 
              listings={listings} 
              userId={user.id} 
              onDelete={handleDeleteListing}
            />
          </section>
        )}

        {tab === "profile" && (
          <section className="max-w-2xl mx-auto">
            {user ? (
              <ProfileForm userId={user.id} />
            ) : (
              <div className="rounded-2xl border bg-card shadow-sm p-8 text-center">
                <p className="text-muted-foreground">Please sign in to view your profile</p>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto mt-10 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} RooMN — campus-first roommates & subleases
      </footer>
    </div>
  );
}
