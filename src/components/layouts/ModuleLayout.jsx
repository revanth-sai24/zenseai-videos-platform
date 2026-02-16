"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineHome,
  HiChevronRight,
  HiChevronLeft,
  HiChevronDown,
  HiChevronUp,
  HiSquares2X2,
} from "react-icons/hi2";
import { HiOutlineViewGrid } from "react-icons/hi";
import { FeatureGridPopup } from "@/components/features/FeatureGridPopup";
import { HiDatabase } from "react-icons/hi";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

import UserMenu from "@/components/features/UserMenu";
import clsx from "clsx";

// Sidebar Route Item Component
const SidebarRouteItem = ({ 
  route, 
  pathname, 
  fullPath,
  router, 
  sidebarCollapsed, 
  expandedRoutes, 
  toggleRouteExpansion,
  setMobileMenuOpen = null 
}) => {
  const hasChildren = route.children && route.children.length > 0;
  const hasPath = route.path && route.path !== '#';
  const isExpanded = expandedRoutes[route.name] || expandedRoutes[route.path];
  const isActive = hasPath && pathname === route.path;
  
  // Check if any child is active by comparing with full path (including query params)
  const isChildActive = hasChildren && route.children.some(child => {
    return fullPath === child.path || pathname === child.path.split('?')[0];
  });

  const handleRouteClick = () => {
    if (hasChildren) {
      // If it has children, toggle expansion
      toggleRouteExpansion(route.name || route.path);
      
      // Only navigate if it has a valid path
      if (hasPath) {
        router.push(route.path);
        if (setMobileMenuOpen) setMobileMenuOpen(false);
      }
    } else if (hasPath) {
      // Navigate to route only if it has a path
      router.push(route.path);
      if (setMobileMenuOpen) setMobileMenuOpen(false);
    }
  };

  const handleChildClick = (childPath) => {
    router.push(childPath);
    if (setMobileMenuOpen) setMobileMenuOpen(false);
  };

  return (
    <div className="space-y-1 relative">
      {/* Parent Route */}
      <Button
        variant={isActive || isChildActive ? "default" : "ghost"}
        className={clsx(
          "w-full transition-all duration-200 group",
          sidebarCollapsed ? "justify-center px-2" : "justify-between",
          (isActive || isChildActive) && "bg-primary text-primary-foreground",
          !hasPath && hasChildren && "cursor-pointer" // Make dropdown-only parents clickable
        )}
        onClick={handleRouteClick}
        title={sidebarCollapsed ? route.name : undefined}
      >
        <div className="flex items-center">
          <route.icon className="h-4 w-4" />
          {!sidebarCollapsed && <span className="ml-2">{route.name}</span>}
        </div>
        
        {/* Expansion Arrow - show for all routes with children */}
        {hasChildren && !sidebarCollapsed && (
          <div className="ml-auto">
            {isExpanded ? (
              <HiChevronUp className="h-4 w-4" />
            ) : (
              <HiChevronDown className="h-4 w-4" />
            )}
          </div>
        )}
      </Button>

      {/* Child Routes - Desktop Expanded View */}
      {hasChildren && isExpanded && !sidebarCollapsed && (
        <div className="ml-6 space-y-1 mt-1">
          {route.children.map((child) => {
            const isChildItemActive = fullPath === child.path || fullPath.startsWith(child.path.split('?')[0]);
            return (
              <button
                key={child.path}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center gap-2 ${
                  isChildItemActive
                    ? 'bg-gray-100 text-gray-900 font-medium' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => handleChildClick(child.path)}
              >
                <child.icon className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm">{child.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Collapsed state - show children in floating dropdown */}
      {hasChildren && sidebarCollapsed && (
        <div className="relative group">
          {/* Invisible hover trigger */}
          <div className="absolute inset-0 w-full h-full" />
          
          {/* Floating dropdown */}
          <div className="absolute left-full top-0 ml-2 bg-card border border-gray-200 rounded-md shadow-lg z-50 min-w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
            <div className="p-2 space-y-1">
              <div className="px-2 py-1 text-xs font-semibold text-gray-500 border-b">
                {route.name}
              </div>
              {route.children.map((child) => (
                <Button
                  key={child.path}
                  variant={pathname === child.path ? "default" : "ghost"}
                  className="w-full justify-start text-sm py-2 h-8"
                  onClick={() => handleChildClick(child.path)}
                >
                  <child.icon className="h-3 w-3" />
                  <span className="ml-2">{child.name}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function ModuleLayout({ 
  children, 
  sidebarRoutes, 
  moduleName, 
  openSidebar = true 
}) {
  const [showGridMenu, setShowGridMenu] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(!openSidebar);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedRoutes, setExpandedRoutes] = useState({});
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Build full URL with query params for comparison
  const fullPath = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');

  // Auto-expand parent routes when child is active
  useEffect(() => {
    const newExpandedRoutes = { ...expandedRoutes };
    let shouldUpdate = false;

    sidebarRoutes?.forEach(route => {
      if (route.children && route.children.length > 0) {
        const hasActiveChild = route.children.some(child => pathname === child.path);
        const routeKey = route.name || route.path;
        
        if (hasActiveChild && !newExpandedRoutes[routeKey]) {
          newExpandedRoutes[routeKey] = true;
          shouldUpdate = true;
        }
      }
    });

    if (shouldUpdate) {
      setExpandedRoutes(newExpandedRoutes);
    }
  }, [pathname, sidebarRoutes]);

  const toggleRouteExpansion = (routeKey) => {
    setExpandedRoutes(prev => ({
      ...prev,
      [routeKey]: !prev[routeKey]
    }));
  };



  // Render mobile menu with parent-child support
  const renderMobileMenu = () => (
    <div className="space-y-2">
      {sidebarRoutes?.map((route, index) => (
        <SidebarRouteItem
          key={route.path || route.name || index}
          route={route}
          pathname={pathname}
          fullPath={fullPath}
          router={router}
          sidebarCollapsed={false}
          expandedRoutes={expandedRoutes}
          toggleRouteExpansion={toggleRouteExpansion}
          setMobileMenuOpen={setMobileMenuOpen}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <Card className="border-b rounded-none sticky top-0 z-30 bg-primary">
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 relative">
                {/* Desktop Sidebar Toggle */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="hidden lg:flex hover:bg-white/20 text-white border-white/30 hover:border-white/50 hover:text-white transition-colors"
                >
                  {sidebarCollapsed ? (
                    <HiChevronRight className="h-4 w-4" />
                  ) : (
                    <HiChevronLeft className="h-4 w-4" />
                  )}
                </Button>

                {/* Mobile Menu Toggle */}
                <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                  <SheetTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="lg:hidden hover:bg-white/20 text-white border-white/30 hover:border-white/50 hover:text-white transition-colors"
                    >
                      <HiOutlineBars3 className="h-4 w-4" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-0 w-64">
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold">Menu</h2>
                      </div>
                      <nav>
                        {renderMobileMenu()}
                      </nav>
                    </div>
                  </SheetContent>
                </Sheet>

                {/* Breadcrumb */}
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowGridMenu(!showGridMenu)}
                    className="hover:bg-white/20 text-white border-white/30 hover:border-white/50 transition-colors hover:text-white"
                  >
                    <HiSquares2X2 className="h-4 w-4" />
                  </Button>
                  {showGridMenu && (
                    <FeatureGridPopup onClose={() => setShowGridMenu(false)} />
                  )}
                  
                  <span className="text-white font-medium">{moduleName}</span>
                </div>
              </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="md"
                onClick={() => router.push("/modules")}
                className="hover:bg-white/20 text-white border-white/30 hover:border-white/50 hover:text-white transition-colors p-2"
              >
                <HiOutlineHome className="h-5 w-5" />
              </Button>
              
              {/* User Menu - Updated to use the new UserMenu component */}
              <UserMenu variant="dark" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div
          className={`hidden lg:block bg-card border-r transition-all duration-300 relative ${
            sidebarCollapsed ? "w-16" : "w-64"
          }`}
        >
          <div className="p-4">
            <nav className="space-y-2">
              {sidebarRoutes?.map((route, index) => (
                <SidebarRouteItem
                  key={route.path || route.name || index}
                  route={route}
                  pathname={pathname}
                  fullPath={fullPath}
                  router={router}
                  sidebarCollapsed={sidebarCollapsed}
                  expandedRoutes={expandedRoutes}
                  toggleRouteExpansion={toggleRouteExpansion}
                />
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}