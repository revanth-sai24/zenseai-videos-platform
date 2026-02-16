'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { HiCpuChip, HiArrowRightOnRectangle, HiUserCircle, HiSquares2X2, HiChartBar, HiCog8Tooth } from 'react-icons/hi2';
import { HiShieldCheck } from 'react-icons/hi';
import { IoRocketSharp } from 'react-icons/io5';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { FeatureGridPopup } from '@/components/features/FeatureGridPopup';
import ModuleCategoryFilter from '@/components/features/ModuleCategoryFilter';
import ModuleCard from '@/components/features/ModuleCard';
import VideoModal from '@/components/features/VideoModal';
import { getModulesByCategory, getAllModules, zenseAIModules } from '@/lib/zenseai-modules-data';



export default function VideosPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  
  // State for filtering and video modal
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedModule, setSelectedModule] = useState(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [isClient, setIsClient] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Handle client-side only code and authentication check
  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      const storedEmail = localStorage.getItem('userEmail');
      
      // Check if user is authenticated (has email in localStorage)
      if (!storedEmail || storedEmail.trim() === '') {
        // User is not authenticated, redirect to login
        console.log('No authenticated user found, redirecting to login...');
        router.replace('/'); // Use replace instead of push to prevent back navigation
        return;
      }
      
      // Validate email domain even from localStorage (extra security)
      const emailDomain = storedEmail.split('@')[1]?.toLowerCase();
      const allowedDomains = ['databricks.com', 'zensar.com'];
      
      if (!allowedDomains.includes(emailDomain)) {
        // Invalid domain in localStorage, clear and redirect
        console.log('Invalid email domain found in localStorage, clearing and redirecting...');
        localStorage.removeItem('userEmail');
        router.replace('/');
        return;
      }
      
      // User is authenticated with valid domain
      setUserEmail(storedEmail);
      setIsAuthenticated(true);
      setIsCheckingAuth(false);
    } else {
      // Server-side or no window object, set checking auth to false
      setIsCheckingAuth(false);
    }
  }, [router]);



  const handleLogout = async () => {
    // await logout();
    // use the logout API route
    try {
      const response = await fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: userEmail }),
      });
        const data = await response.json();
        if (response.ok) {
            console.log('✅ Logout successful:', data);
        }
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      // Always clear localStorage and redirect, even if API call fails
      if (typeof window !== 'undefined') {
        localStorage.removeItem('userEmail');
      }
      setIsAuthenticated(false);
      setUserEmail('');
      router.replace('/'); // Use replace to prevent back navigation
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const handleWatchVideo = (module) => {
    setSelectedModule(module);
    setIsVideoModalOpen(true);
  };

  const handleCloseVideoModal = () => {
    setIsVideoModalOpen(false);
    setSelectedModule(null);
  };

  // Get filtered modules
  const filteredModules = getModulesByCategory(selectedCategory);
  
  // Get category description and styling
  const categoryDescription = selectedCategory !== 'all' 
    ? zenseAIModules[selectedCategory]?.description 
    : null;
  
  const getCategoryIcon = () => {
    switch(selectedCategory) {
      case 'ZenseAI.Data Governance':
        return <HiShieldCheck className="w-6 h-6" />;
      case 'ZenseAI.Data Engineering':
        return <IoRocketSharp className="w-6 h-6" />;
      case 'ZenseAI.Data Insights':
        return <HiChartBar className="w-6 h-6" />;
      case 'ZenseAI.Data AMS':
        return <HiCog8Tooth className="w-6 h-6" />;
      default:
        return null;
    }
  };
  
  const getCategoryColor = () => {
    return 'border-l-blue-500 bg-blue-50/30';
  };
  
  const getCategoryTextColor = () => {
    return 'text-blue-700';
  };
  
  const getCategoryIconBg = () => {
    return 'bg-blue-100 text-blue-600';
  };

  // Quick stats data (you can make this dynamic later)
  const stats = [
    { label: 'Active Connections', value: '12', icon: '🔗' },
    { label: 'Data Sources', value: '8', icon: '💾' },
    { label: 'Models Created', value: '24', icon: '🧠' },
    { label: 'Pipelines Running', value: '6', icon: '⚡' },
  ];

  // Show loading spinner while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, show nothing (redirect will handle navigation)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo Section */}
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <HiCpuChip className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  {/* <Link
                    // href="https://zenseaidata.z19.web.core.windows.net/"
                    // target="_blank" 
                    // rel="noopener noreferrer"
                    // className="text-primary hover:text-primary/80 transition-colors cursor-pointer"
                //   >
                    ZenseAI.Data
                  </Link> */}
                  {/* <span className="ml-1">Data</span> */}
                   ZenseAI.Data
                </h1>
              </div>
            </div>

            {/* Profile Section */}
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {isClient && userEmail ? userEmail.split('@')[0] : ''}
                  </p>
                  {/* <p className="text-xs text-muted-foreground">
                    {userEmail}
                  </p> */}
                </div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="/api/placeholder/32/32" alt="Profile" />
                      <AvatarFallback>
                        {isClient && userEmail ? userEmail.charAt(0).toUpperCase() : 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    {/* <Avatar className="h-8 w-8">
                      <AvatarImage src="/api/placeholder/32/32" alt="Profile" />
                      <AvatarFallback>
                        {(localStorage.getItem('userEmail')).charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar> */}
                    {/* <div className="flex flex-col space-y-1">
                      <span className="text-sm font-medium">{localStorage.getItem('userEmail') }</span>
                    </div> */}
                  </div>
                  <div className="px-2 pb-2 space-y-1">
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium">Email:</span> {isClient ? userEmail : ''}
                    </div>
                  
                  </div>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center space-x-2 cursor-pointer text-red-600 focus:text-red-600"
                  >
                    <HiArrowRightOnRectangle className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </nav>



      {/* Main Content */}
      <main className="container mx-auto px-4 pt-8 pb-12">
        
        {/* Filter Section */}
        <div className="mb-8">
          {categoryDescription ? (
            <div className="flex items-center justify-between gap-6 bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3 flex-1">
                <div className={`${getCategoryIconBg()} p-2 rounded-md flex-shrink-0`}>
                  {getCategoryIcon()}
                </div>
                <div className="flex-1">
                  <h3 className={`text-lg font-semibold ${getCategoryTextColor()} mb-1`}>
                    {selectedCategory.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {categoryDescription}
                  </p>
                </div>
              </div>
              <div className="flex-shrink-0">
                <ModuleCategoryFilter 
                  selectedCategory={selectedCategory}
                  onCategoryChange={handleCategoryChange}
                />
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <ModuleCategoryFilter 
                selectedCategory={selectedCategory}
                onCategoryChange={handleCategoryChange}
              />
            </div>
          )}
        </div>

        {/* Modules Grid */}
        <div className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredModules.map((module) => (
              <ModuleCard
                key={module.id}
                module={module}
                onWatchVideo={handleWatchVideo}
              />
            ))}
          </div>
          {filteredModules.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No modules found for this category.</p>
            </div>
          )}
        </div>

      </main>

      {/* Video Modal */}
      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={handleCloseVideoModal}
        module={selectedModule}
      />



      {/* Footer */}
      <footer className="border-t bg-muted/50 py-8 mt-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} ZenseAI.Data Platform
            </div>
            {/* <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <span>Powered by</span>
              <span className="font-semibold text-primary">Zensar Technologies</span>
            </div> */}
          </div>
        </div>
      </footer>
    </div>
  );
}