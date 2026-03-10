import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Shield } from "lucide-react";
import { Button } from "./ui/button";
import Banner from "./Banner";
import AuthModal from "./AuthModal";

export default function LandingPage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");

  return (
    <>
      <div className="min-h-screen bg-background p-4 md:p-8">
        {/* Header Banner */}
        <Banner
          user={null}
          onSignIn={() => {
            setAuthMode("login");
            setAuthOpen(true);
          }}
          onSignUp={() => {
            setAuthMode("signup");
            setAuthOpen(true);
          }}
        />

        {/* Main Content */}
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-6xl mx-auto mt-6"
        >
          {/* Hero */}
          <div className="text-center mb-16 md:mb-20">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Find Your Campus Community
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              RooMN is the campus-first marketplace for finding roommates and subleases. 
              Connect with verified students, browse listings with smart filters, and find the perfect living situation.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                size="lg"
                variant="default"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthOpen(true);
                }}
              >
                Sign Up to Get Started
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => {
                  setAuthMode("login");
                  setAuthOpen(true);
                }}
              >
                Already have an account? Sign In
              </Button>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-2 gap-5 mb-16">
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border p-6 text-sm text-gray-700 space-y-3"
            >
              <div className="flex items-center gap-2 font-semibold">
                <Shield className="w-5 h-5" /> Verified & Safe
              </div>
              <p>
                Only .edu emails allowed. Every user is verified as a real student. 
                We built moderation tools to keep the community safe.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border p-6 text-sm text-gray-700 space-y-3"
            >
              <div className="flex items-center gap-2 font-semibold">
                <Heart className="w-5 h-5" /> Smart Browsing
              </div>
              <p>
                Filter by campus, rent range, room type, and more. Save your favorite listings. 
                Message landlords and roommates directly—no middlemen.
              </p>
            </motion.div>
          </div>

          {/* Coming Next */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl border p-6 text-sm text-gray-700 space-y-3"
          >
            <div className="font-semibold">Coming Next</div>
            <ul className="list-disc pl-5 space-y-1">
              <li>Auth: Email + .edu domain verification</li>
              <li>Stripe Checkout for $5 listing fee</li>
              <li>Backend (Supabase) + DB schema</li>
              <li>Image uploads & moderation queue</li>
              <li>Search ranking tuned to quality & recency</li>
            </ul>
          </motion.div>
        </motion.main>

        {/* Footer */}
        <footer className="max-w-6xl mx-auto mt-16 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} RooMN — campus-first roommates & subleases
        </footer>
      </div>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
      />
    </>
  );
}
