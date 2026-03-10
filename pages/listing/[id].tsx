import { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, Heart, Share2, MapPin, Calendar, DollarSign, 
  Bed, Home, Zap, PawPrint, Mail, Phone, Shield, CheckCircle2, X
} from "lucide-react";
import { supabaseServer } from "../../lib/supabaseServer";
import type { GetServerSideProps } from "next";

export default function ListingDetail({ listing }: { listing?: any }) {
  const [saved, setSaved] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showGallery, setShowGallery] = useState(false);

  if (!listing) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-3xl mx-auto">
          <p className="text-muted-foreground">Listing not found.</p>
          <Link href="/" className="text-primary underline">← Back</Link>
        </div>
      </div>
    );
  }

  const postedAt = listing.posted_at ?? listing.created_at ?? Date.now();
  const campus = listing.campus ?? "Unknown campus";
  const location = listing.location;
  const startDate = listing.start_date;
  const endDate = listing.end_date;
  const roomType = listing.room_type ?? "Room";
  const rent = listing.rent ?? 0;
  const images = Array.isArray(listing.images) ? listing.images : [];
  const utilitiesIncluded = !!listing.utilities_included;
  const furnished = !!listing.furnished;
  const pets = !!listing.pets;
  const contact = listing.contact ?? "N/A";
  const title = listing.title ?? "Untitled Listing";
  const description = listing.description ?? "";

  const coverImage = images[0] || "https://images.unsplash.com/photo-1560185008-b033106af2b9";
  const isEmail = contact.includes("@");
  const hasMultipleImages = images.length > 1;

  return (
    <div className="min-h-screen bg-background">
      {/* Full Screen Image Gallery Modal */}
      {showGallery && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center">
          <button
            onClick={() => setShowGallery(false)}
            className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-5xl w-full px-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[selectedImageIndex] || coverImage}
              alt={`${title} - Photo ${selectedImageIndex + 1}`}
              className="w-full h-auto max-h-[85vh] object-contain rounded-lg"
            />
            <div className="flex justify-center gap-2 mt-4 overflow-x-auto pb-2">
              {images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                    idx === selectedImageIndex ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Header Navigation */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <Link 
              href="/" 
              className="flex items-center gap-2 text-sm hover:text-primary transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to listings</span>
            </Link>
            <div className="flex items-center gap-2">
              <button 
                className="p-2 rounded-lg hover:bg-accent transition"
                onClick={() => navigator.share?.({ url: window.location.href, title })}
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button 
                className={`p-2 rounded-lg hover:bg-accent transition ${saved ? 'text-red-600' : ''}`}
                onClick={() => setSaved(!saved)}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative">
        <button 
          onClick={() => setShowGallery(true)}
          className="relative w-full aspect-[21/9] md:aspect-[21/7] bg-gray-100 cursor-pointer group"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImage}
            alt={title}
            className="w-full h-full object-cover group-hover:opacity-95 transition"
          />
          {hasMultipleImages && (
            <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1.5 rounded-lg text-sm">
              1 / {images.length} photos
            </div>
          )}
        </button>
        
        {/* Thumbnail Grid */}
        {hasMultipleImages && (
          <div className="absolute bottom-4 left-4 flex gap-2 overflow-x-auto max-w-md">
            {images.slice(0, 4).map((img: string, idx: number) => (
              <button
                key={idx}
                onClick={() => {
                  setSelectedImageIndex(idx);
                  setShowGallery(true);
                }}
                className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 border-white shadow-lg hover:scale-105 transition"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
            {images.length > 4 && (
              <button
                onClick={() => setShowGallery(true)}
                className="flex-shrink-0 w-20 h-20 rounded-lg bg-black/50 backdrop-blur border-2 border-white shadow-lg hover:bg-black/60 transition flex items-center justify-center text-white text-xs font-medium"
              >
                +{images.length - 4}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Main Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title & Basic Info */}
            <div className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold">{title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{campus}{location ? ` • ${location}` : ""}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Bed className="w-4 h-4" />
                  <span>{roomType}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  Posted {new Date(postedAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold mb-4">About this rental</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {description}
              </p>
            </div>

            {/* Rent & Details */}
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold mb-6">Pricing & Type</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 rounded-lg border bg-primary/5">
                  <DollarSign className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium text-lg">${rent}/month</div>
                    <div className="text-sm text-muted-foreground">Monthly rent</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-lg border">
                  <Home className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">{roomType}</div>
                    <div className="text-sm text-muted-foreground">Room type</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold mb-6">Amenities & Features</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {utilitiesIncluded && (
                  <div className="flex items-start gap-3 p-4 rounded-lg border bg-accent/50">
                    <Zap className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <div className="font-medium">Utilities included</div>
                      <div className="text-sm text-muted-foreground">Water, electric, internet</div>
                    </div>
                  </div>
                )}
                {furnished && (
                  <div className="flex items-start gap-3 p-4 rounded-lg border bg-accent/50">
                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <div className="font-medium">Furnished</div>
                      <div className="text-sm text-muted-foreground">Move-in ready</div>
                    </div>
                  </div>
                )}
                {pets && (
                  <div className="flex items-start gap-3 p-4 rounded-lg border bg-accent/50">
                    <PawPrint className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <div className="font-medium">Pets allowed</div>
                      <div className="text-sm text-muted-foreground">Pet-friendly</div>
                    </div>
                  </div>
                )}
                {!utilitiesIncluded && !furnished && !pets && (
                  <div className="col-span-2 text-center text-muted-foreground py-4">
                    No additional amenities listed
                  </div>
                )}
              </div>
            </div>

            {/* Availability */}
            <div className="border-t pt-8">
              <h2 className="text-xl font-semibold mb-6">Availability</h2>
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-accent">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Move-in</div>
                    <div className="font-medium">{new Date(startDate).toLocaleDateString()}</div>
                  </div>
                </div>
                {endDate && (
                  <>
                    <div className="text-muted-foreground">→</div>
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-accent">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Move-out</div>
                        <div className="font-medium">{new Date(endDate).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Sticky Contact Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Contact Card */}
              <div className="rounded-2xl border shadow-lg p-6 space-y-6 bg-card">
                <div>
                  <div className="text-3xl font-bold mb-1">${rent}<span className="text-lg font-normal text-muted-foreground">/month</span></div>
                  <div className="text-sm text-muted-foreground">{roomType}</div>
                </div>

                <div className="space-y-3">
                  <a
                    href={isEmail ? `mailto:${contact}` : `tel:${contact}`}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition"
                  >
                    {isEmail ? <Mail className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                    Contact Poster
                  </a>
                  <div className="text-center text-sm text-muted-foreground">
                    {isEmail ? contact : `Call ${contact}`}
                  </div>
                </div>

                <div className="pt-4 border-t space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Available</span>
                    <span className="font-medium">{new Date(startDate).toLocaleDateString()}</span>
                  </div>
                  {endDate && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Lease ends</span>
                      <span className="font-medium">{new Date(endDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Safety Card */}
              <div className="rounded-xl border p-4 space-y-3 bg-amber-50 border-amber-200">
                <div className="flex items-center gap-2 text-amber-900">
                  <Shield className="w-4 h-4" />
                  <span className="font-medium text-sm">Safety tips</span>
                </div>
                <ul className="text-xs text-amber-800 space-y-1 ml-6 list-disc">
                  <li>Meet in a public place first</li>
                  <li>Never send money before viewing</li>
                  <li>Verify the person matches the listing</li>
                  <li>Trust your instincts</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.params as { id: string };

  try {
    const { data: listing, error } = await supabaseServer
      .from("listings")
      .select("*")
      .eq("id", id)
      .eq("status", "active")
      .single();

    if (error || !listing) {
      return {
        notFound: true,
      };
    }

    // Transform images to ensure it's an array
    const transformed = {
      ...listing,
      images: Array.isArray(listing.images) ? listing.images : [],
    };

    return {
      props: { listing: transformed },
    };
  } catch (err) {
    console.error("Error fetching listing:", err);
    return {
      notFound: true,
    };
  }
};

