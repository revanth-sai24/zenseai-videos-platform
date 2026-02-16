"use client";

import React, { memo } from "react";
import { useAuth } from "@/hooks/useAuth";
import UserMenu from "@/components/features/UserMenu";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
// import home icon
import { Home } from "lucide-react";

const Header = () => {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  return (
    <header className="bg-primary text-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-white-900">ZenseAI.Data

            <span className="text-sm font-bold text-white-500 pl-3">
            AI Infused Data Engineering
          </span>
          </h1>
          
        </div>

        <div className="flex items-center gap-4">
          {/* add the home button to navigate to /modules  */}
          <Button onClick={() => router.push("/modules")}>
            <Home />
          </Button>
          <div className="bg-white rounded-md">
            {isAuthenticated ? (
              <UserMenu />
            ) : (
              <Button onClick={() => router.push("/")}>Login</Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default memo(Header);
