"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader } from "../../components/ui/card";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (user) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[linear-gradient(to_bottom,#E6DBFF_20%,#ffffff_80%,#ffffff80_100%)]">
      <div className="max-w-md w-full space-y-8 text-center animate-fade-in-up">
        <Card className="bg-white/95 backdrop-blur-sm border-gray-200 shadow-2xl">
          <CardHeader>
            <img
              src="/assets/headerIcon.png"
              alt="StratEdge Logo"
              className="mx-auto h-16 w-auto animate-fade-in"
            />
            <p className="mt-2 text-gray-600 animate-slide-in-right">
              Location-based business intelligence platform
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button
                asChild
                className="w-full bg-[linear-gradient(135deg,#6B46C1,#8B5CF6)] hover:bg-[linear-gradient(135deg,#5A3BA8,#7C3AED)] text-white animate-fade-in-up"
                style={{ animationDelay: "0.2s" }}
              >
                <Link href="/login">Sign In</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full border-[var(--primary-purple)] text-[var(--primary-purple)] bg-transparent hover:bg-purple-50 animate-fade-in-up"
                style={{ animationDelay: "0.4s" }}
              >
                <Link href="/register">Sign Up</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
