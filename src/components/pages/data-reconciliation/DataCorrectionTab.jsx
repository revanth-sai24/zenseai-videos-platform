"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ExcelUpload from './ExcelUpload';
import TableBrowser from './TableBrowser';
import RecordCorrection from './RecordCorrection';
import JobsManager from './JobsManager';
import SuggestedCorrections from './SuggestedCorrections';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Database, GitMerge, Sparkles, Clock } from 'lucide-react';
import { API_URLs } from '@/lib/apis';
import { clearTablesCache } from '@/lib/datarec_tableCacheUtils';

export default function DataCorrectionTab(){
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('upload');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [tables, setTables] = useState([]);

  // Handle URL parameters for job selection and tab switching
  useEffect(() => {
    const tab = searchParams.get('tab');
    const jobId = searchParams.get('jobId');

    console.log('DataCorrectionTab URL params - tab:', tab, 'jobId:', jobId);

    // Only set tab if it's a valid navigation with jobId or if it's a main tab
    if (tab && (jobId || ['upload', 'tables', 'correction'].includes(tab))) {
      setActiveTab(tab);
    } else if (tab && !jobId) {
      // If tab is specified but no jobId, clean the URL and go to main tab
      router.replace('/modules/data-reconciliation/data-correction', { scroll: false });
      setActiveTab(tab === 'jobs' ? 'upload' : tab);
    }

    if (jobId) {
      // Fetch job details
      fetchJobDetails(jobId);
    } else if (tab === 'jobs' || tab === 'suggestions') {
      // If trying to access jobs/suggestions without jobId, redirect to main page
      router.replace('/modules/data-reconciliation/data-correction', { scroll: false });
      setActiveTab('upload');
    }
  }, [searchParams, router]);

  const fetchJobDetails = async (jobId) => {
    try {
      console.log('Fetching job details for jobId:', jobId);
      const apiUrl = API_URLs.dc_get_job_status(jobId);
      console.log('API URL:', apiUrl);
      
      const response = await fetch(apiUrl);
      console.log('Response status:', response.status, response.statusText);
      
      if (response.ok) {
        const apiResponse = await response.json();
        console.log('API Response:', JSON.stringify(apiResponse, null, 2));
        
        // Extract job data from the nested structure
        const jobData = apiResponse.status || apiResponse;
        
        console.log('Extracted job data:');
        console.log('Job ID from response:', jobData.job_id || jobData.id);
        console.log('Table 1:', jobData.table1_name);
        console.log('Table 2:', jobData.table2_name);
        
        setSelectedJob(jobData);
      } else {
        const errorData = await response.text();
        console.error('Failed to fetch job details:', response.status, response.statusText, errorData);
        
        // If job not found, clean URL and redirect to main page
        if (response.status === 404) {
          console.log('Job not found, redirecting to main page');
          clearJobState();
          setActiveTab('upload');
        }
      }
    } catch (error) {
      console.error('Error fetching job details:', error);
      // On error, also clean URL and redirect
      clearJobState();
      setActiveTab('upload');
    }
  };

  const handleUploadComplete = () => {
    // Clear tables cache so new table appears immediately
    clearTablesCache();
    setRefreshTrigger(prev => prev + 1);
    setActiveTab('tables');
  };

  const handleCorrectionStarted = () => {
    setActiveTab('jobs');
  };

  const handleJobSelect = (job) => {
    setSelectedJob(job);
    setActiveTab('jobs');
  };

  const handleNavigateToSuggestions = (job) => {
    setSelectedJob(job);
    setActiveTab('suggestions');
  };

  // Clear job state and URL parameters
  const clearJobState = () => {
    console.log('Clearing job state and URL parameters');
    setSelectedJob(null);
    router.replace('/modules/data-reconciliation/data-correction', { scroll: false });
  };

  // Handle tab changes and clean URL when needed
  const handleTabChange = (newTab) => {
    console.log('Tab changing from', activeTab, 'to', newTab);
    setActiveTab(newTab);
    
    // Clean URL when navigating away from jobs with specific jobId
    if (newTab !== 'jobs' && newTab !== 'suggestions') {
      clearJobState();
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-foreground">Data Reconciliation</h1>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">Upload, analyze, and correct data using AI-powered similarity matching</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <div className="border-b border-muted/30 mb-4 sm:mb-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 lg:w-auto lg:grid-cols-none lg:inline-flex gap-1">
            <TabsTrigger value="upload" className="flex items-center gap-1 sm:gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white text-xs sm:text-sm">
              <Upload className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Upload</span>
              <span className="hidden sm:inline">Excel</span>
            </TabsTrigger>
            <TabsTrigger value="tables" className="flex items-center gap-1 sm:gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white text-xs sm:text-sm">
              <Database className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Tables</span>
            </TabsTrigger>
            <TabsTrigger value="correction" className="flex items-center gap-1 sm:gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white text-xs sm:text-sm">
              <GitMerge className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Correction</span>
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-1 sm:gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white text-xs sm:text-sm">
              <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">Jobs</span>
            </TabsTrigger>
            <TabsTrigger value="suggestions" className="flex items-center gap-1 sm:gap-2 data-[state=active]:bg-blue-900 data-[state=active]:text-white text-xs sm:text-sm">
              <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden xs:inline">AI</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="space-y-4 sm:space-y-6">

          <TabsContent value="upload" className="space-y-4 sm:space-y-6">
            <Card className="overflow-hidden">
              <CardHeader className="px-4 sm:px-6 py-4">
                <CardTitle className="text-lg sm:text-xl">Feature 1: Excel Upload</CardTitle>
                <p className="text-sm text-muted-foreground">Upload Excel files to create new tables in the data correction database. Select a primary key to ensure data integrity.</p>
              </CardHeader>
              <CardContent className="px-0 sm:px-6 pb-4 sm:pb-6">
                <ExcelUpload onUploadComplete={handleUploadComplete} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tables" className="space-y-4 sm:space-y-6">
            <Card className="overflow-hidden">
              <CardHeader className="px-4 sm:px-6 py-4">
                <CardTitle className="text-lg sm:text-xl">Feature 2: Table Browser</CardTitle>
                <p className="text-sm text-muted-foreground">Browse uploaded tables, view their structure, and examine data. Primary keys are highlighted for easy identification.</p>
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
                <TableBrowser refreshTrigger={refreshTrigger} onSelectTable={(t)=>{setSelectedTable(t); setActiveTab('correction');}} onTablesLoaded={setTables} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="correction" className="space-y-4 sm:space-y-6">
            <Card className="overflow-hidden">
              <CardHeader className="px-4 sm:px-6 py-4">
                <CardTitle className="text-lg sm:text-xl">Feature 3: AI-Powered Record Correction</CardTitle>
                <p className="text-sm text-muted-foreground">Compare records between two tables using AI-generated similarity functions. This process identifies similar records for data correction and deduplication.</p>
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
                <RecordCorrection tableName={selectedTable} onCorrectionStarted={handleCorrectionStarted} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jobs" className="space-y-4 sm:space-y-6">
            <Card className="overflow-hidden">
              <CardHeader className="px-4 sm:px-6 py-4">
                <CardTitle className="text-lg sm:text-xl">Processing Jobs</CardTitle>
                <p className="text-sm text-muted-foreground">Monitor all data correction jobs, their progress, and results. View job details, download results, or cancel running jobs.</p>
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
                <JobsManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="suggestions" className="space-y-4 sm:space-y-6">
            <Card className="overflow-hidden">
              <CardHeader className="px-4 sm:px-6 py-4">
                <CardTitle className="text-lg sm:text-xl">Feature 4: Suggested Corrections</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Review similarity analysis results and apply AI-generated golden record suggestions to improve data quality and consistency.
                  {selectedJob && (
                    <span className="block mt-1 text-blue-900 font-medium text-xs sm:text-sm">
                      Viewing results for: {selectedJob.table1_name} ↔ {selectedJob.table2_name}
                    </span>
                  )}
                </p>
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
                <SuggestedCorrections tables={tables} selectedJob={selectedJob} />
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
