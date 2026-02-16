"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart3, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  Activity,
  TrendingUp,
  Calendar,
  Database,
  Sparkles,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { API_URLs } from '@/lib/apis';
import protectedApiClient from '@/lib/protectedApiClient';

export const DataReconciliationDashboard = ({ onJobSelect, onNavigateToSuggestions, onRefreshRequest }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [jobsPerPage] = useState(10);

  useEffect(() => {
    loadDashboardData();
    // Auto-refresh every 30 seconds to reduce server load
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);
      else setLoading(true);
      setError(null);
      
      const response = await protectedApiClient.dataReconciliation.getStats(API_URLs.dc_get_dashboard_stats);
      const data = response.data;
      // const response = await fetch(API_URLs.dc_get_dashboard_stats);
      // const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Failed to load dashboard data');
      }

      setDashboardData(data);
      // Reset to first page when data changes
      setCurrentPage(1);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData(true);
  };

  // Expose refresh function to parent component
  React.useEffect(() => {
    if (typeof onRefreshRequest === 'function') {
      onRefreshRequest(handleRefresh);
    }
  }, [onRefreshRequest]);

  const handleForceJobStart = async (jobId) => {
    try {
      // const response = await fetch(API_URLs.dc_force_job_processing(jobId), {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' }
      // });

      const response = await protectedApiClient.dataReconciliation.dcForceJobProcessing(API_URLs.dc_force_job_processing(jobId));


      
      const result = await response.json();
      
      if (result.success) {
        console.log(`Job ${jobId} processing forced successfully`);
        // Refresh dashboard to show updated status
        loadDashboardData(true);
      } else {
        console.error(`Failed to force job ${jobId}:`, result.error);
      }
    } catch (error) {
      console.error(`Error forcing job ${jobId}:`, error);
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'running': return 'bg-blue-50 text-blue-950 border-blue-200';
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'failed': return 'bg-red-50 text-red-700 border-red-200';
      case 'cancelled': return 'bg-slate-50 text-slate-700 border-slate-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'running': return <Activity className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'failed': return <XCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  if (loading && !dashboardData) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center py-12">
          <div className="relative flex items-center justify-center">
            {/* Animated Data Flow Visualization */}
            <div className="relative">
              {/* Central hub */}
              <div className="w-8 h-8 bg-gradient-to-r from-blue-900 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                <BarChart3 className="h-4 w-4 text-white" />
              </div>
              
              {/* Orbiting data points */}
              <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                </div>
                <div className="absolute top-1/2 -right-6 transform -translate-y-1/2">
                  <div className="w-3 h-3 bg-blue-800 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                </div>
                <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
                  <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>
                <div className="absolute top-1/2 -left-6 transform -translate-y-1/2">
                  <div className="w-3 h-3 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: '1.5s' }}></div>
                </div>
              </div>
              
              {/* Outer ring */}
              <div className="absolute inset-0 w-16 h-16 border-2 border-blue-200 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
            </div>
          </div>
          <div className="text-center mt-12">
            <span className="text-lg font-medium text-gray-700">Loading Dashboard</span>
            <div className="flex items-center justify-center mt-3 space-x-1">
              <div className="w-2 h-2 bg-blue-800 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-800 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-blue-800 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span className="text-sm text-gray-500 mt-3 block">Analyzing reconciliation data</span>
          </div>
        </div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-lg font-semibold text-red-700">Failed to load dashboard</p>
              <p className="text-sm text-red-600 mt-2">{error}</p>
              <Button onClick={() => loadDashboardData()} className="mt-4">
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{dashboardData?.stats?.total_jobs || 0}</div>
            <p className="text-xs text-muted-foreground">
              All time reconciliation jobs
            </p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-green-600">
              {dashboardData?.stats?.completed_jobs || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Successfully completed jobs
            </p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Running</CardTitle>
            <Activity className="h-4 w-4 text-blue-900 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-blue-900">
              {dashboardData?.stats?.running_jobs || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently processing
            </p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-yellow-600">
              {dashboardData?.stats?.pending_jobs || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Queued for processing
            </p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-red-600">
              {dashboardData?.stats?.failed_jobs || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Processing failed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Jobs */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-4">
          <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 flex-shrink-0" />
              <span className="text-lg sm:text-xl">Recent Jobs</span>
            </div>
            {dashboardData?.recent_jobs?.length > jobsPerPage && (
              <div className="text-sm text-gray-500">
                {((currentPage - 1) * jobsPerPage) + 1}-{Math.min(currentPage * jobsPerPage, dashboardData.recent_jobs.length)} of {dashboardData.recent_jobs.length}
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          {dashboardData?.recent_jobs?.length > 0 ? (
            <>
              <div className="space-y-3 sm:space-y-4">
                {dashboardData.recent_jobs
                  .slice((currentPage - 1) * jobsPerPage, currentPage * jobsPerPage)
                  .map((job) => (
                    <div
                      key={job.job_id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors gap-3 sm:gap-0"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                          <Badge className={`${getStatusColor(job.status)} flex items-center gap-1 self-start sm:self-auto`}>
                            {getStatusIcon(job.status)}
                            {job.status}
                          </Badge>
                          <span className="font-medium text-sm sm:text-base truncate">
                            {job.table1_name} ↔ {job.table2_name}
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-xs sm:text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">Started: {formatDateTime(job.created_at)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Database className="h-3 w-3 flex-shrink-0" />
                            <span>Job ID: {job.job_id.slice(0, 8)}...</span>
                          </div>
                        </div>
                        {job.status === 'running' && job.progress !== undefined && (
                          <div className="mt-2">
                            <Progress value={job.progress} className="h-2" />
                            <span className="text-xs text-gray-500 mt-1">{job.progress}% complete</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 flex-shrink-0">
                        {job.status === 'completed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onNavigateToSuggestions(job)}
                            className="flex items-center gap-1 text-xs sm:text-sm"
                          >
                            <Sparkles className="h-3 w-3 flex-shrink-0" />
                            <span className="hidden sm:inline">View AI Suggestions</span>
                            <span className="sm:hidden">AI Suggestions</span>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onJobSelect(job)}
                          className="text-xs sm:text-sm"
                        >
                          <span className="hidden sm:inline">View Job Details</span>
                          <span className="sm:hidden">Details</span>
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
              
              {/* Pagination Controls */}
              {dashboardData.recent_jobs.length > jobsPerPage && (
                <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-4 border-t gap-4">
                  <div className="text-sm text-gray-600 text-center sm:text-left">
                    Showing {((currentPage - 1) * jobsPerPage) + 1} to {Math.min(currentPage * jobsPerPage, dashboardData.recent_jobs.length)} of {dashboardData.recent_jobs.length} jobs
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="flex items-center gap-1"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.ceil(dashboardData.recent_jobs.length / jobsPerPage) })
                        .map((_, index) => (
                          <Button
                            key={index + 1}
                            variant={currentPage === index + 1 ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(index + 1)}
                            className="w-8 h-8 p-0"
                          >
                            {index + 1}
                          </Button>
                        ))
                        .slice(Math.max(0, currentPage - 3), Math.min(Math.ceil(dashboardData.recent_jobs.length / jobsPerPage), currentPage + 2))
                      }
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(dashboardData.recent_jobs.length / jobsPerPage)))}
                      disabled={currentPage === Math.ceil(dashboardData.recent_jobs.length / jobsPerPage)}
                      className="flex items-center gap-1"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No reconciliation jobs found</p>
              <p className="text-sm">Start by creating a new data reconciliation job</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Jobs Summary */}
      {(dashboardData?.stats?.running_jobs > 0 || dashboardData?.stats?.pending_jobs > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Active Jobs Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dashboardData?.active_jobs?.map((job) => (
                <div
                  key={job.job_id}
                  className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(job.status)}
                    <div>
                      <span className="font-medium">
                        {job.table1_name} ↔ {job.table2_name}
                      </span>
                      <div className="text-sm text-gray-600">
                        {job.status === 'running' ? 'Processing...' : 'Waiting in queue'}
                      </div>
                    </div>
                  </div>
                  {job.status === 'running' && job.progress !== undefined && (
                    <div className="flex items-center gap-2">
                      <Progress value={job.progress} className="h-2 w-24" />
                      <span className="text-sm font-medium">{job.progress}%</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DataReconciliationDashboard;