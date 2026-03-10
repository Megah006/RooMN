import { useId, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { DollarSign, PlusCircle, Loader2, X, CheckCircle2, UploadCloud, Trash2, MapPin, Calendar, Home, Image as ImageIcon, AlertCircle } from "lucide-react";
import type { Listing } from "../types/Listing";
import { uploadMultipleImages } from "../lib/upload";

type Props = {
  form: Omit<Listing, "id" | "postedAt" | "postedBy">;
  setForm: (next: Omit<Listing, "id" | "postedAt" | "postedBy">) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  successMsg: string;
  errorMsg: string;
  onDismissSuccess: () => void;
  onDismissError: () => void;
};

export default function PostListingForm({
  form, setForm, onSubmit, submitting, successMsg, errorMsg, onDismissSuccess, onDismissError,
}: Props) {
  const utilId = useId();
  const furnId = useId();
  const petsId = useId();
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageError, setImageError] = useState("");

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setImageError("");

    const MAX_IMAGES = 10;
    const currentImageCount = form.images?.length || 0;

    // Check if adding these images would exceed the limit
    if (currentImageCount >= MAX_IMAGES) {
      setImageError(`Maximum ${MAX_IMAGES} images allowed. Remove some to add more.`);
      return;
    }

    const remainingSlots = MAX_IMAGES - currentImageCount;
    if (files.length > remainingSlots) {
      setImageError(`You can only add ${remainingSlots} more image(s). Maximum ${MAX_IMAGES} total.`);
      return;
    }

    // Validate all files first (client-side)
    const validImages: File[] = [];
    const errors: string[] = [];
    const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
    const MAX_SIZE = 5 * 1024 * 1024;

    for (const file of files) {
      // Check extension
      const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        errors.push(`${file.name}: Invalid extension. Use JPG, PNG, WebP, or GIF`);
        continue;
      }

      // Check size
      if (file.size > MAX_SIZE) {
        errors.push(`${file.name}: Too large (max 5MB)`);
        continue;
      }

      // Check MIME type
      if (!file.type.startsWith("image/")) {
        errors.push(`${file.name}: Not an image file`);
        continue;
      }

      validImages.push(file);
    }

    if (errors.length > 0) {
      setImageError(errors.join("; "));
    }

    if (validImages.length === 0) return;

    setUploadingImages(true);

    try {
      const urls = await uploadMultipleImages(validImages);
      if (urls.length > 0) {
        setForm({
          ...form,
          images: [...(form.images || []), ...urls],
        });
      }
      if (urls.length < validImages.length) {
        setImageError("Some files failed to upload. Try again.");
      }
    } catch (err) {
      setImageError(err instanceof Error ? err.message : "Failed to upload images");
    } finally {
      setUploadingImages(false);
      // Clear the file input so the same files can be selected again if needed
      e.target.value = '';
    }
  }

  function removeImage(index: number) {
    setForm({
      ...form,
      images: form.images?.filter((_, i) => i !== index) || [],
    });
  }

  const MAX_TITLE_LENGTH = 100;
  const MAX_DESCRIPTION_LENGTH = 1000;

  return (
    <div className="rounded-2xl border bg-gradient-to-b from-muted/20 to-muted/40 shadow-sm">
      <div className="p-6 space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <PlusCircle className="w-5 h-5" />
            <h2 className="font-semibold text-xl">Post a Listing</h2>
          </div>
          <p className="text-sm text-muted-foreground">Fill out the details below to create your listing</p>
        </div>

        {successMsg && (
          <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 p-3 rounded-xl">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
            <button onClick={onDismissSuccess} className="ml-auto">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
            <AlertCircle className="w-4 h-4" />
            <span>{errorMsg}</span>
            <button onClick={onDismissError} className="ml-auto">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <form className="space-y-8" onSubmit={onSubmit}>
          {/* Basic Information Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <Home className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">Basic Information</h3>
            </div>
            
            <div>
              <label className="text-sm font-medium">Title *</label>
              <Input className="mt-1.5"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value.slice(0, MAX_TITLE_LENGTH) })}
                placeholder="e.g., Cozy Private Room Near Campus - Available May"
                maxLength={MAX_TITLE_LENGTH}
                required />
              <p className="text-xs text-muted-foreground mt-1">
                {form.title.length}/{MAX_TITLE_LENGTH} characters
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Campus *</label>
                <Select value={form.campus} onValueChange={(v) => setForm({ ...form, campus: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select campus" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UMN">UMN - University of Minnesota</SelectItem>
                    <SelectItem value="UMich">UMich - University of Michigan</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Location
                </label>
                <Input className="mt-1.5"
                  value={form.location || ""}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g., 123 Main St, Dinkytown" />
                <p className="text-xs text-muted-foreground mt-1">Street address or neighborhood</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Monthly Rent (USD) *</label>
                <div className="relative mt-1.5">
                  <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input type="number" value={form.rent}
                    onChange={(e) => setForm({ ...form, rent: Number(e.target.value) })}
                    className="pl-9"
                    min={0} required />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Room Type *</label>
                <Select value={form.roomType}
                  onValueChange={(v) => setForm({ ...form, roomType: v as Listing["roomType"] })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Private Room","Shared Room","Studio","1BR Sublease","Other"].map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Availability Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">Availability</h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Start Date *</label>
                <Input className="mt-1.5" type="date" value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
                <p className="text-xs text-muted-foreground mt-1">When is the room available?</p>
              </div>
              <div>
                <label className="text-sm font-medium">End Date (Optional)</label>
                <Input className="mt-1.5" type="date" value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                <p className="text-xs text-muted-foreground mt-1">Leave blank if ongoing</p>
              </div>
            </div>
          </div>

          {/* Amenities Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">Amenities & Features</h3>
            </div>
            
            <div className="grid md:grid-cols-3 gap-4">
              <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-accent transition">
                <input id={utilId} type="checkbox"
                  checked={form.utilitiesIncluded}
                  onChange={(e) => setForm({ ...form, utilitiesIncluded: e.target.checked })}
                  className="w-4 h-4" />
                <span className="text-sm font-medium">Utilities Included</span>
              </label>
              <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-accent transition">
                <input id={furnId} type="checkbox"
                  checked={form.furnished}
                  onChange={(e) => setForm({ ...form, furnished: e.target.checked })}
                  className="w-4 h-4" />
                <span className="text-sm font-medium">Furnished</span>
              </label>
              <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-accent transition">
                <input id={petsId} type="checkbox"
                  checked={!!form.pets}
                  onChange={(e) => setForm({ ...form, pets: e.target.checked })}
                  className="w-4 h-4" />
                <span className="text-sm font-medium">Pets OK</span>
              </label>
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea className="mt-1.5" rows={6} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value.slice(0, MAX_DESCRIPTION_LENGTH) })}
                maxLength={MAX_DESCRIPTION_LENGTH}
                placeholder="Describe the space, nearby amenities, transportation, ideal roommate, house rules, etc. Be detailed to attract the right match!" />
              <p className="text-xs text-muted-foreground mt-1">
                {form.description.length}/{MAX_DESCRIPTION_LENGTH} characters
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">Contact Information *</label>
              <Input className="mt-1.5" value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder="you@umn.edu or (555) 555-5555" 
                type="text"
                required />
              <p className="text-xs text-muted-foreground mt-1">Email or phone number for potential roommates</p>
            </div>
          </div>

          {/* Photos Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <ImageIcon className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">Photos</h3>
              {form.images && form.images.length > 0 && (
                <span className="ml-auto text-xs font-medium text-muted-foreground">({form.images.length}/10)</span>
              )}
            </div>

            {imageError && (
              <div className="text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg text-sm flex items-start gap-2">
                <X className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{imageError}</span>
              </div>
            )}

            {/* Image previews */}
            {form.images && form.images.length > 0 && (
              <div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {form.images.map((url, idx) => (
                    <div key={idx} className="relative group aspect-square">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-full object-cover rounded-lg border-2 border-border"
                      />
                      {idx === 0 && (
                        <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                          Cover
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-lg hover:bg-red-700 transition opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  💡 First photo is your cover image. Remove and re-add to reorder.
                </p>
              </div>
            )}

            {/* Upload area */}
            {(form.images?.length || 0) < 10 ? (
              <label className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 cursor-pointer hover:border-primary hover:bg-accent/50 transition-all group">
                <div className="p-3 rounded-full bg-accent group-hover:bg-primary/10 transition">
                  <UploadCloud className="w-8 h-8 text-muted-foreground group-hover:text-primary transition" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-foreground">
                    {uploadingImages ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Uploading photos...
                      </span>
                    ) : (
                      "Click to upload photos"
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    JPG, PNG, WebP, GIF • Max 5MB each • Up to 10 images
                  </p>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageUpload}
                  disabled={uploadingImages}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center justify-center border-2 border-dashed border-muted rounded-lg p-6 bg-muted/50">
                <div className="text-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <span className="text-sm text-muted-foreground font-medium">Maximum 10 images reached</span>
                </div>
              </div>
            )}
          </div>

          {/* Submit Section */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span>$5 posting fee <span className="text-xs">(coming soon)</span></span>
            </div>
            <Button type="submit" disabled={submitting} size="lg" className="min-w-[120px]">
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Posting…
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Post Listing
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
