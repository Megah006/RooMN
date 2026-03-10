import Image from "next/image";
import { Button } from "./ui/button";
import { motion } from "framer-motion";
import { Search, PlusCircle, Heart, Users, LogOut, List } from "lucide-react";
import Link from "next/link";
import { User } from "@supabase/supabase-js";
import { signOut } from "../lib/auth";

interface BannerProps {
  user: User | null;
  tab?: "listings" | "post" | "saved" | "your-listings" | "profile";
  onTabChange?: (tab: "listings" | "post" | "saved" | "your-listings" | "profile") => void;
  onSignIn?: () => void;
  onSignUp?: () => void;
  onSignOut?: () => void;
}

export default function Banner({
  user,
  tab,
  onTabChange,
  onSignIn,
  onSignUp,
  onSignOut,
}: BannerProps) {
  const handleSignOut = async () => {
    await signOut();
    onSignOut?.();
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto"
    >
      {/* Top Row - Logo and Auth */}
      <div className="flex items-center justify-between pb-4 border-b">
        <button
          onClick={() => onTabChange?.("listings")}
          aria-label="RooMN home"
          className="group inline-flex flex-col items-start gap-1 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Image
            src="/logo.svg"
            alt="RooMN"
            width={400}
            height={200}
            priority
            className="h-10 w-auto md:h-12 transition-transform duration-200 ease-out
                       group-hover:scale-105 group-active:scale-95"
          />
          <span className="text-xs text-muted-foreground">
            Roommates & Subleasing For Your Campus
          </span>
        </button>

        <div className="flex items-center gap-2">
          {user ? (
            <Button
              variant="ghost"
              size="default"
              onClick={handleSignOut}
              title={`Signed in as ${user?.email}`}
              className="text-muted-foreground"
            >
              <LogOut className="w-4 h-4 md:mr-2" />
              <span className="hidden md:inline">Sign Out</span>
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="default" onClick={onSignIn}>
                Sign In
              </Button>
              <Button variant="default" size="default" onClick={onSignUp}>
                Sign Up
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Bottom Row - Navigation Tabs */}
      {user && (
        <nav className="flex items-center gap-1 overflow-x-auto pt-3 pb-2 -mx-1 px-1">
          <Button
            variant={tab === "listings" ? "default" : "ghost"}
            onClick={() => onTabChange?.("listings")}
            size="default"
            className="flex-shrink-0"
          >
            <Search className="w-4 h-4 md:mr-2" />
            <span className="hidden sm:inline">Browse</span>
          </Button>
          <Button
            variant={tab === "post" ? "default" : "ghost"}
            onClick={() => onTabChange?.("post")}
            size="default"
            className="flex-shrink-0"
          >
            <PlusCircle className="w-4 h-4 md:mr-2" />
            <span className="hidden sm:inline">Post</span>
          </Button>
          <Button
            variant={tab === "your-listings" ? "default" : "ghost"}
            onClick={() => onTabChange?.("your-listings")}
            size="default"
            className="flex-shrink-0"
          >
            <List className="w-4 h-4 md:mr-2" />
            <span className="hidden sm:inline">Your Listings</span>
          </Button>
          <Button
            variant={tab === "saved" ? "default" : "ghost"}
            onClick={() => onTabChange?.("saved")}
            size="default"
            className="flex-shrink-0"
          >
            <Heart className="w-4 h-4 md:mr-2" />
            <span className="hidden sm:inline">Saved</span>
          </Button>
          <Button
            variant={tab === "profile" ? "default" : "ghost"}
            onClick={() => onTabChange?.("profile")}
            size="default"
            className="flex-shrink-0"
          >
            <Users className="w-4 h-4 md:mr-2" />
            <span className="hidden sm:inline">Profile</span>
          </Button>
        </nav>
      )}
    </motion.header>
  );
}

