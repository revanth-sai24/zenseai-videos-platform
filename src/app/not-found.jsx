"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HiHome, HiArrowLeft, HiExclamationTriangle } from "react-icons/hi2";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="container mx-auto max-w-2xl">
        <Card className="text-center">
          <CardHeader className="pb-8">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
              <HiExclamationTriangle className="h-10 w-10 text-destructive" />
            </div>
            <CardTitle className="text-4xl font-bold mb-2">404</CardTitle>
            <CardTitle className="text-2xl mb-4">Page Not Found</CardTitle>
            <CardDescription className="text-lg">
              The page you're looking for doesn't exist or under developement.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Don't worry, you can get back on track with one of these
                options:
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/">
                  <Button size="lg" className="w-full sm:w-auto">
                    <HiHome className="mr-2 h-4 w-4" />
                    Go to Home
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => window.history.back()}
                  className="w-full sm:w-auto"
                >
                  <HiArrowLeft className="mr-2 h-4 w-4" />
                  Go Back
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-4">
                Popular pages you might be looking for:
              </p>

              <div className="flex flex-wrap gap-2 justify-center">
                <Link href="/modules/connection-manager">
                  <Button variant="link" size="sm">
                    Connection Manager
                  </Button>
                </Link>
                <Link href="/modules/data-profiling">
                  <Button variant="link" size="sm">
                    Data Profiling
                  </Button>
                </Link>
                <Link href="/modules/data-quality">
                  <Button variant="link" size="sm">
                    Data Quality
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
