import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Button } from "../ui/button";
import { Search, MapPin, DollarSign, Home, X } from "lucide-react";

type Props = {
  query: string; setQuery: (v: string) => void;
  campus: string; setCampus: (v: string) => void;
  maxRent: string; setMaxRent: (v: string) => void;
  roomType: string; setRoomType: (v: string) => void;
};

export default function ListingFilters({
  query, setQuery, campus, setCampus, maxRent, setMaxRent, roomType, setRoomType,
}: Props) {
  const hasFilters = query || campus !== "UMN" || maxRent || roomType;

  const clearFilters = () => {
    setQuery("");
    setCampus("UMN");
    setMaxRent("");
    setRoomType("");
  };

  return (
    <div className="rounded-xl border bg-muted/30 p-4 shadow-sm mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">Filter Listings</h3>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs">
            <X className="w-3 h-3 mr-1" />
            Clear all
          </Button>
        )}
      </div>
      
      <div className="grid md:grid-cols-4 gap-4">
        <div>
          <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
            <Search className="w-3.5 h-3.5 text-muted-foreground" />
            Search
          </label>
          <Input
            placeholder="Keywords..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
            <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
            Campus
          </label>
          <Select value={campus} onValueChange={setCampus}>
            <SelectTrigger><SelectValue placeholder="Select campus" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="UMN">UMN - University of Minnesota</SelectItem>
              <SelectItem value="UMich">UMich - University of Michigan</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
            <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
            Max Rent
          </label>
          <div className="relative">
            <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              className="pl-9" 
              placeholder="e.g., 900" 
              type="number"
              value={maxRent} 
              onChange={(e) => setMaxRent(e.target.value)} 
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium flex items-center gap-1.5 mb-2">
            <Home className="w-3.5 h-3.5 text-muted-foreground" />
            Room Type
          </label>
          <Select value={roomType} onValueChange={setRoomType}>
            <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
            <SelectContent>
              {["Private Room","Shared Room","Studio","1BR Sublease","Other"].map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
