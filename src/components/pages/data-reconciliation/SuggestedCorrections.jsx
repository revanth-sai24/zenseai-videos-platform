"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Slider } from '@/components/ui/slider';
import { Sparkles, Eye, Loader2, AlertCircle, CheckCircle, BarChart3, ArrowRight } from 'lucide-react';
import { dataCorrectionService } from '@/lib/dataCorrectionService';
import { API_URLs } from '@/lib/apis';
import toast, { Toaster } from 'react-hot-toast';

export const SuggestedCorrections = ({ selectedJob = null }) => {
  const [latestJob, setLatestJob] = useState(null);
  const [jobTableData, setJobTableData] = useState(null);
  const [similarityThreshold, setSimilarityThreshold] = useState([0.7]); // Default 70% for better accuracy
  const [loading, setLoading] = useState(false); // For table data loading only
  const [loadingJob, setLoadingJob] = useState(false); // For job metadata loading
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedTable, setSelectedTable] = useState('table1');
  const [similarRecords, setSimilarRecords] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [showJobSelector, setShowJobSelector] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  // New states for two approaches
  const [suggestionMode, setSuggestionMode] = useState('individual'); // 'individual' or 'bulk'
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [bulkResults, setBulkResults] = useState(null);
  const [showBulkReview, setShowBulkReview] = useState(false);
  const [applyingIndividual, setApplyingIndividual] = useState(false);
  const [individualApplicationResult, setIndividualApplicationResult] = useState(null);
  // New states for success dialogs
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [bulkApplyLoading, setBulkApplyLoading] = useState(false);


  // Use selectedJob if provided, otherwise load latest
  useEffect(() => { 
    if (selectedJob) {
      console.log('Using selectedJob from props:', selectedJob);
      console.log('selectedJob structure:', JSON.stringify(selectedJob, null, 2));
      setLatestJob(selectedJob);
      // Don't load available jobs when specific job is selected
      return; // Important: exit early to prevent loading latest job
    }
    
    // Only load latest job if no selectedJob is provided
    loadLatestJobData(); 
    // Load available jobs for selector only when no specific job
    loadAvailableJobs();
  }, [selectedJob]);
  
  // Don't auto-load table data - let user manually load it when needed
  // This improves performance significantly, especially for large datasets

  const loadLatestJobData = async () => {
    try { 
      setLoadingJob(true); 
      setError(null); 
      const res = await fetch(API_URLs.dc_get_latest_successful_job); 
      const j = await res.json(); 
      if (!res.ok) throw new Error(j?.error || 'Failed to load latest job'); 
      setLatestJob(j); 
      // Auto-hide the job selector since we have a default
      setShowJobSelector(false);
    } catch (err) { 
      setError(err.message || String(err)); 
    } finally { 
      setLoadingJob(false); 
    } 
  };

  const loadAvailableJobs = async () => {
    try {
      const res = await fetch(API_URLs.dc_get_all_jobs + '?status=completed&limit=20');
      const data = await res.json();
      if (res.ok) {
        setAvailableJobs(data.jobs || []);
      }
    } catch (err) {
      console.error('Failed to load available jobs:', err);
    }
  };

  const handleBulkProcessing = async () => {
    if (!latestJob) {
      setError('No job selected');
      toast.error('No job selected');
      return;
    }

    const jobId = getJobId(latestJob);
    if (!jobId) {
      setError('Job ID not found');
      toast.error('Job ID not found');
      return;
    }

    setBulkProcessing(true);
    setError(null);
    
    try {
      // Invert threshold: UI shows 70% but backend needs 30% (1 - 0.7 = 0.3)
      // Higher UI value → Lower backend threshold → More suggestions
      const displayThreshold = similarityThreshold[0];
      const actualThreshold = 1 - displayThreshold;
      
      console.log('Starting bulk processing with job_id:', jobId);
      console.log('Display threshold (UI):', displayThreshold, '(' + (displayThreshold * 100).toFixed(0) + '%)');
      console.log('Actual threshold (Backend):', actualThreshold, '(' + (actualThreshold * 100).toFixed(0) + '%)');
      
      // Call bulk processing API with inverted threshold
      const res = await fetch(API_URLs.dc_bulk_ai_suggestions, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_id: jobId,
          threshold: actualThreshold
        })
      });

      // Handle NaN values in JSON response by replacing them with null
      const responseText = await res.text();
      const sanitizedText = responseText.replace(/:\s*NaN/g, ': null');
      const data = JSON.parse(sanitizedText);
      
      console.log('Bulk processing API response:', data);
      
      if (!res.ok) {
        // Check if it needs comparison first
        if (data.needs_comparison) {
          throw new Error('Please load tables first by clicking the "Load Tables (Optional)" button below before running bulk AI processing.');
        }
        throw new Error(data?.error || 'Bulk processing failed');
      }

      if (!data.suggestions || data.suggestions.length === 0) {
        toast.error('No suggestions found. Try increasing the similarity threshold for more results.');
        return;
      }

      console.log('Setting bulk results and opening dialog');
      setBulkResults(data);
      setShowBulkReview(true);
      
      toast.success(`Found ${data.records_with_suggestions} records with suggestions!`);
    } catch (err) {
      console.error('Bulk processing error:', err);
      const errorMsg = err.message || String(err);
      setError(errorMsg);
      toast.error(`Error: ${errorMsg}`);
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleApplyIndividualSuggestion = async () => {
    if (!selectedRecord || !analysis || !latestJob || !jobTableData) {
      setError('Missing required data for applying suggestion');
      return;
    }

    const jobId = getJobId(latestJob);
    if (!jobId) {
      setError('Job ID not found');
      return;
    }

    // Get the source table name
    const sourceTableName = selectedTable === 'table1' ? 
      jobTableData.table1?.name : 
      jobTableData.table2?.name;

    if (!sourceTableName) {
      setError('Source table name not found');
      return;
    }

    setApplyingIndividual(true);
    setIndividualApplicationResult(null);

    try {
      // Build corrected record from analysis improvements
      const correctedRecord = {...selectedRecord};
      
      // Apply improvements from analysis
      if (analysis.improvements && Array.isArray(analysis.improvements)) {
        analysis.improvements.forEach(improvement => {
          if (improvement.field && improvement.suggested_value !== undefined) {
            correctedRecord[improvement.field] = improvement.suggested_value;
          }
        });
      }

      // Also check for field-level analysis
      Object.keys(analysis).forEach(key => {
        if (key !== 'improvements' && key !== 'analysis_summary' && 
            analysis[key] && typeof analysis[key] === 'object' && 
            analysis[key].suggested_value !== undefined) {
          correctedRecord[key] = analysis[key].suggested_value;
        }
      });

      // Get record ID (primary key)
      const tableData = selectedTable === 'table1' ? jobTableData.table1 : jobTableData.table2;
      const tableInfo = await fetch(API_URLs.dc_get_table_info(tableData.name));
      const tableInfoData = await tableInfo.json();
      const primaryKey = tableInfoData.table_info?.primary_key || 'id';
      const recordId = selectedRecord[primaryKey];

      if (!recordId) {
        throw new Error('Record ID not found');
      }

      // Apply individual suggestion
      const res = await fetch(API_URLs.dc_apply_individual_suggestion, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_table_name: sourceTableName,
          record_id: recordId,
          corrected_record: correctedRecord,
          job_id: jobId,
          confidence: analysis.overall_confidence || 0.8,
          similarity_score: similarRecords.length > 0 ? similarRecords[0].similarity_score : 0.5
        })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result?.error || 'Failed to apply suggestion');

      setIndividualApplicationResult(result);
      
      // Show success dialog instead of alert
      if (result.success) {
        setSuccessMessage(`Success! Record corrected and saved to target table: ${result.target_table_name}`);
        setShowSuccessDialog(true);
      }

    } catch (err) {
      setError(err.message || String(err));
      setIndividualApplicationResult({
        success: false,
        error: err.message || String(err)
      });
    } finally {
      setApplyingIndividual(false);
    }
  };

  const handleApplyBulkSuggestions = async () => {
    if (!bulkResults || !bulkResults.suggestions || !latestJob || !jobTableData) {
      setError('No bulk results available');
      return;
    }

    // No conflict resolution needed - AI only suggests missing/invalid data improvements
    // All suggestions are auto-applicable

    const jobId = getJobId(latestJob);
    if (!jobId) {
      setError('Job ID not found');
      return;
    }

    // Get the source table name (typically table1)
    const sourceTableName = jobTableData.table1?.name;
    if (!sourceTableName) {
      setError('Source table name not found');
      return;
    }

    // Set loading state briefly
    setBulkApplyLoading(true);
    
    // Small delay to show button feedback
    setTimeout(() => {
      setBulkApplyLoading(false);
      
      // Close the bulk review dialog
      setShowBulkReview(false);

      // Show initial progress toast
      toast.loading(
        `🔄 Processing ${bulkResults.suggestions.length} suggestions in background...`,
        {
          duration: 4000,
          position: 'top-right',
          style: {
            background: '#10B981',
            color: 'white',
          },
        }
      );

      // Process in background - don't await this
      processBulkSuggestionsInBackground(sourceTableName, jobId, bulkResults.suggestions);
    }, 500);
  };

  const processBulkSuggestionsInBackground = async (sourceTableName, jobId, suggestions) => {
    try {
      // Start the background process
      const res = await fetch(API_URLs.dc_apply_bulk_suggestions, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_table_name: sourceTableName,
          job_id: jobId,
          suggestions: suggestions
        })
      });

      const result = await res.json();
      
      // Show detailed result dialog after processing completes
      if (result.success) {
        const appliedCount = result.applied_count || 0;
        const totalCount = suggestions.length;
        const hasErrors = result.errors && result.errors.length > 0;
        
        // Build a formatted message
        let message = `✅ Bulk Processing Complete!\n\n`;
        message += `Successfully applied ${appliedCount} out of ${totalCount} suggestions to the target table.\n`;
        
        if (hasErrors) {
          message += `\n⚠️ Warnings/Errors:\n`;
          result.errors.slice(0, 5).forEach((err, idx) => {
            message += `${idx + 1}. ${err}\n`;
          });
          if (result.errors.length > 5) {
            message += `... and ${result.errors.length - 5} more\n`;
          }
        }
        
        setSuccessMessage(message);
        setShowSuccessDialog(true);
        
        toast.success(
          `🎉 Bulk processing complete! Applied ${appliedCount}/${totalCount} suggestions`,
          {
            duration: 6000,
            position: 'top-right',
            style: {
              background: '#10B981',
              color: 'white',
              fontWeight: '500',
            },
          }
        );
        
      } else {
        const errorMessage = `❌ Bulk Processing Failed\n\n${result.error || 'Unknown error occurred'}`;
        setSuccessMessage(errorMessage);
        setShowSuccessDialog(true);
        
        toast.error(
          `❌ Bulk processing failed: ${result.error}`,
          {
            duration: 6000,
            position: 'top-right',
          }
        );
      }

    } catch (err) {
      const errorMessage = `❌ Bulk Processing Error\n\n${err.message || 'Unknown error occurred'}`;
      setSuccessMessage(errorMessage);
      setShowSuccessDialog(true);
      
      toast.error(
        `❌ Error in bulk processing: ${err.message}`,
        {
          duration: 6000,
          position: 'top-right',
        }
      );
    }
  };

  const loadJobTableData = async () => {
    if (!latestJob) {
      console.log('No latestJob available');
      return;
    }
    
    const jobId = getJobId(latestJob);
    if (!jobId) {
      console.error('No job ID found in job object:', latestJob);
      setError(`Job ID not found in job object`);
      return;
    }
    
    try { 
      setLoading(true); 
      setError(null); 
      setLoadingStep('Loading table data...');
      
      // Load table data directly - simplified for better performance
      const tableDataUrl = API_URLs.dc_get_job_table_data(jobId);
      const res = await fetch(tableDataUrl); 
      const d = await res.json(); 
      
      if (!res.ok) {
        throw new Error(d?.error || 'Failed to load job table data'); 
      }
      
      setJobTableData(d); 
    } catch (err) { 
      console.error('Error loading job table data:', err);
      const errorMessage = err.message || String(err);
      setError(`Failed to load job data: ${errorMessage}`);
    } finally { 
      setLoading(false); 
      setLoadingStep('');
    } 
  };

  const handleCheckSuggestions = async (record, table) => {
    if (!latestJob || !jobTableData) {
      setError('No job data available'); 
      return;
    }
    
    if (!record) {
      setError('No record selected'); 
      return;
    }


    
    setSelectedRecord(record); setSelectedTable(table); setShowSuggestions(true); setSuggestionsLoading(true); setSimilarRecords([]); setAnalysis(null);
    try {
      const tableData = table === 'table1' ? jobTableData.table1 : jobTableData.table2;
      
      if (!tableData || !tableData.name) {
        throw new Error(`Table data not found for ${table}`);
      }
      
      const tableName = tableData.name;
      const infoRes = await fetch(API_URLs.dc_get_table_info(tableName));
      const tableInfo = await infoRes.json();
      if (!infoRes.ok) throw new Error(tableInfo?.error || 'Failed to load table info');
      
      const pk = tableInfo.table_info?.primary_key || tableInfo.primary_key || tableInfo.primaryKey;
      
      if (!pk) {
        throw new Error('Primary key not found in table info');
      }
      

      
      const pkValue = record && typeof record === 'object' ? record[pk] : null;
      if (!pkValue) { 
        setError(`Primary key value not found. Key: ${pk}, Record: ${JSON.stringify(record)}`); 
        setSuggestionsLoading(false); 
        return; 
      }

      // If we're checking a record from table1, prefer the dedicated similarity-suggestions endpoint
      if (table === 'table1') {
        const sugRes = await fetch(API_URLs.dc_get_similarity_suggestions, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ job_id: getJobId(latestJob), table1_record_id: pkValue })
        });
        const sugData = await sugRes.json();
        if (!sugRes.ok) throw new Error(sugData?.error || 'Failed to fetch similarity suggestions');
        // backend may return similar_records or suggestions
        const suggestions = sugData.similar_records || sugData.suggestions || sugData.data || [];
        console.log('Similarity suggestions received:', suggestions);
        setSimilarRecords(Array.isArray(suggestions) ? suggestions : []);
        // if backend also returns analysis, use it
        if (sugData.analysis) {
          setAnalysis(sugData.analysis);
        }
        // fall back to analyze-record if no analysis provided but we have similar records
        if ((!sugData.analysis || !sugData.analysis.analysis_summary) && suggestions.length > 0) {
          try {
            const analysisRes = await fetch(API_URLs.dc_analyze_record_improvements, {
              method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ current_record: record, similar_records: suggestions.map(sr => sr.record || sr), context: { job_id: getJobId(latestJob), table: table, threshold: 1 - similarityThreshold[0], primary_key_column: pk, primary_key_value: pkValue, source_table: tableName } })
            });
            const analysisResult = await analysisRes.json();
            if (analysisRes.ok && analysisResult && typeof analysisResult === 'object') {
              const analysisData = analysisResult.analysis || analysisResult || null;
              setAnalysis(analysisData);
            }
          } catch (e) { /* ignore analysis error */ }
        }
      } else {
        // For other tables use the generic get-similar-records endpoint
        const simRes = await fetch(API_URLs.dc_get_similar_records, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ job_id: getJobId(latestJob), table_name: tableName, primary_key_value: pkValue, min_threshold: 1 - similarityThreshold[0] })
        });
        const similarData = await simRes.json();
        if (!simRes.ok) throw new Error(similarData?.error || 'Failed to fetch similar records');
        setSimilarRecords(similarData.similar_records || []);
        if ((similarData.similar_records || []).length > 0) {
          const analysisRes = await fetch(API_URLs.dc_analyze_record_improvements, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ current_record: record, similar_records: similarData.similar_records.map(sr=>sr.record), context: { job_id: getJobId(latestJob), table: table, threshold: 1 - similarityThreshold[0], primary_key_column: pk, primary_key_value: pkValue, source_table: tableName } })
          });
          const analysisResult = await analysisRes.json();
          if (!analysisRes.ok) throw new Error(analysisResult?.error || 'Failed to analyze record');
          if (analysisResult && typeof analysisResult === 'object') {
            const analysisData = analysisResult.analysis || analysisResult || null;
            setAnalysis(analysisData);
          }
        }
      }
    } catch (err) { setError(err.message || String(err)); } finally { setSuggestionsLoading(false); }
  };

  const formatValue = (v) => { if (v === null || v === undefined) return ''; if (typeof v === 'object') return JSON.stringify(v); return String(v); };
  
  // Helper function to safely get job ID from different response structures
  const getJobId = (job) => {
    if (!job) return null;
    if (job.status && job.status.job_id) return job.status.job_id;
    if (job.job_id) return job.job_id;
    if (job.id) return job.id;
    return null;
  };
  
  // Helper function to safely get job field from different response structures
  const getJobField = (job, field) => {
    if (!job) return null;
    if (job.status && job.status[field] !== undefined) return job.status[field];
    if (job[field] !== undefined) return job[field];
    return null;
  };
  const getColumnHeaders = (data) => { 
    if (!data || !Array.isArray(data) || data.length === 0) return []; 
    const firstRecord = data.find(record => record && typeof record === 'object');
    if (!firstRecord) return [];
    return Object.keys(firstRecord); 
  };

  if (loading && !jobTableData) return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <div className="relative">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
        <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border border-blue-300 opacity-30"></div>
      </div>
      <div className="text-center">
        <h3 className="font-medium text-gray-900">Preparing AI Suggestions</h3>
        <p className="text-sm text-gray-600 mt-1">
          {loadingStep || 'Analyzing similarity data and generating insights...'}
        </p>
        <div className="flex items-center justify-center mt-3 space-x-1">
          <div className="w-2 h-2 bg-blue-800 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-blue-800 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-blue-800 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
  if (error && !jobTableData) return (
    <div className="p-6">
      <div className="p-4 bg-red-50 border border-red-200 rounded-md">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-red-700 font-medium">
              {selectedJob ? 'Selected Job Failed to Load' : 'Failed to load data'}
            </p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
            {selectedJob && (
              <div className="mt-2 p-2 bg-red-100 rounded text-xs text-red-700">
                <p><strong>Selected Job ID:</strong> {getJobId(selectedJob) || 'Not found'}</p>
                <p><strong>Job Status:</strong> {getJobField(selectedJob, 'status') || 'Unknown'}</p>
                <p><strong>Total Records:</strong> {getJobField(selectedJob, 'total_records') || 'Unknown'}</p>
                <p><strong>Tables:</strong> {getJobField(selectedJob, 'table1_name')} ↔ {getJobField(selectedJob, 'table2_name')}</p>
                {getJobField(selectedJob, 'total_records') === 0 && (
                  <p className="mt-1 font-medium">⚠️ This job has 0 records - no AI suggestions available</p>
                )}
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => {
                setError(null);
                if (selectedJob) {
                  loadJobTableData();
                } else {
                  loadLatestJobData();
                }
              }}>
                Try Again
              </Button>
              {selectedJob && (
                <Button variant="outline" size="sm" onClick={() => {
                  setError(null);
                  loadLatestJobData();
                }}>
                  Load Latest Job Instead
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Job Information Box - Prominent Display */}
      {latestJob && (
        <Card className="border-2 border-blue-900 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Current Reconciliation Job</h3>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600 font-medium">Job ID:</span>
                    <code className="text-sm font-mono bg-white px-2 py-1 rounded border border-gray-200 font-bold">
                      {String(getJobId(latestJob) || 'N/A')}
                    </code>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600 font-medium">Tables:</span>
                    <div className="flex items-center gap-1">
                      <code className="text-xs font-mono bg-white px-2 py-1 rounded border border-gray-200">
                        {String(getJobField(latestJob, 'table1_name') || 'Table 1')}
                      </code>
                      <ArrowRight className="h-3 w-3 text-gray-500" />
                      <code className="text-xs font-mono bg-white px-2 py-1 rounded border border-gray-200">
                        {String(getJobField(latestJob, 'table2_name') || 'Table 2')}
                      </code>
                    </div>
                  </div>
                </div>
              </div>
              <Badge variant="secondary" className="flex items-center gap-1 bg-green-100 text-green-700 border-green-300">
                <CheckCircle className="h-3 w-3" />
                {String(getJobField(latestJob, 'status') || 'completed')}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Helpful Info for First-time Users */}
      {!selectedJob && availableJobs.length === 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Sparkles className="h-6 w-6 text-blue-900 mt-1" />
              <div>
                <h3 className="font-medium text-blue-900 mb-2">How AI Suggestions Work</h3>
                <div className="text-sm text-blue-800 space-y-2">
                  <p>1. <strong>First, create a data comparison</strong> in the Record Correction tab</p>
                  <p>2. <strong>Wait for the job to complete</strong> (it will find similar records between your tables)</p>
                  <p>3. <strong>Return here</strong> to get AI-powered suggestions for improving your data</p>
                </div>
                <div className="mt-3 p-3 bg-blue-100 rounded-lg">
                  <p className="text-xs text-blue-950">
                    💡 <strong>Tip:</strong> AI suggestions work by analyzing the similarity results from completed jobs and recommending the best data improvements.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data Comparison Selection - Only show if no selectedJob provided and not auto-selected */}
      {/* {!selectedJob && availableJobs.length > 1 && (
        <Card className="border-2 border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-900" />
                  <span className="text-lg font-semibold text-gray-800">Data Comparison</span>
                </div>
                <p className="text-sm text-gray-600 font-normal">
                  Select which table comparison you want to get AI suggestions for
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowJobSelector(!showJobSelector)}
                className="ml-4 flex-shrink-0"
              >
                {showJobSelector ? 'Hide Options' : 'Change Comparison'}
              </Button>
            </CardTitle>
          </CardHeader>
          {showJobSelector && (
            <CardContent className="pt-0">
              
              <div className="space-y-3 max-h-15 overflow-y-auto pr-2">
                {availableJobs.map((job) => (
                  <div
                    key={job.job_id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                      latestJob?.job_id === job.job_id 
                        ? 'border-blue-900 bg-blue-50 shadow-sm' 
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                    onClick={() => {setLatestJob(job); setShowJobSelector(false);}}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="font-semibold text-base text-gray-800 truncate">
                            {String(job.table1_name || '')}
                          </span>
                          <ArrowRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                          <span className="font-semibold text-base text-gray-800 truncate">
                            {String(job.table2_name || '')}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">Completed:</span>
                            <span className="font-medium">{new Date(job.updated_at || job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-green-600">
                            <CheckCircle className="h-3 w-3" />
                            <span>Similarity analysis complete - Ready for AI suggestions</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                          Ready
                        </Badge>
                        {latestJob?.job_id === job.job_id && (
                          <Badge variant="default" className="bg-blue-900 text-white">
                            Selected
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      )} */}

      {/* Suggestion Mode Selection */}
      {latestJob && (
        <Card>
          <CardHeader>
            <CardTitle>AI Suggestion Approaches</CardTitle>
            <p className="text-sm text-gray-600">Choose how you want to apply AI suggestions</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Individual Approach */}
              <div 
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  suggestionMode === 'individual' 
                    ? 'border-blue-900 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSuggestionMode('individual')}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-4 h-4 rounded-full border-2 mt-1 ${
                    suggestionMode === 'individual' 
                      ? 'border-blue-900 bg-blue-900' 
                      : 'border-gray-300'
                  }`}>
                    {suggestionMode === 'individual' && (
                      <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">Record-by-Record</h3>
                    <p className="text-xs text-gray-600 mt-1">
                      Pick specific suggestions for individual records. Review and apply field improvements one by one with full control.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bulk Approach */}
              <div 
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  suggestionMode === 'bulk' 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSuggestionMode('bulk')}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-4 h-4 rounded-full border-2 mt-1 ${
                    suggestionMode === 'bulk' 
                      ? 'border-green-500 bg-green-500' 
                      : 'border-gray-300'
                  }`}>
                    {suggestionMode === 'bulk' && (
                      <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">Bulk Processing + Review</h3>
                    <p className="text-xs text-gray-600 mt-1">
                      AI processes all records automatically with top similarity matches. Review and approve changes in bulk.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bulk Processing Section */}
            {suggestionMode === 'bulk' && (
              <div className="mt-4 pt-4 border-t space-y-4">
                {/* Similarity Threshold for Bulk */}
                <div className="flex items-center gap-4">
                  <BarChart3 className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium">Similarity Threshold:</span>
                  <div className="flex-1 max-w-xs">
                    <Slider
                      value={similarityThreshold}
                      onValueChange={setSimilarityThreshold}
                      max={1}
                      min={0.1}
                      step={0.05}
                      className="w-full"
                    />
                  </div>
                  <span className="text-sm text-gray-600 min-w-[3rem]">
                    {(similarityThreshold[0] * 100).toFixed(0)}%
                  </span>
                </div>
                <p className="text-sm text-gray-600 ml-8">
                  Adjust the threshold to control how similar records must be to show suggestions. Higher values show only very similar records.
                </p>
                
                {/* Two independent buttons side-by-side */}
                {latestJob ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      {/* Button 1: Load Data (Optional - for viewing tables) */}
                      <Button 
                        onClick={loadJobTableData}
                        disabled={loading || jobTableData !== null}
                        className="w-full bg-blue-900 hover:bg-blue-950"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            Loading...
                          </>
                        ) : jobTableData ? (
                          <>
                            <Eye className="h-4 w-4 mr-2" />
                            Data Loaded ✓
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4 mr-2" />
                            Load Tables (Optional)
                          </>
                        )}
                      </Button>
                      
                      {/* Button 2: Start Bulk AI Processing (Independent) */}
                      <Button 
                        onClick={handleBulkProcessing}
                        disabled={bulkProcessing}
                        className="w-full bg-green-600 hover:bg-green-700"
                      >
                        {bulkProcessing ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-4 w-4 mr-2" />
                            Start Bulk AI Processing
                          </>
                        )}
                      </Button>
                    </div>
                    
                    <p className="text-xs text-gray-500 text-center">
                      💡 <strong>Tip:</strong> You can start bulk AI processing directly, or load tables first to review data before processing.
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-800">
                      <strong>⚠️ No job selected.</strong> Please select a reconciliation job from the dashboard.
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Job Info & Threshold Selector */}
      {suggestionMode === 'individual' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Individual Record Suggestions</CardTitle>
              {latestJob && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  {String(getJobField(latestJob, 'status') || 'completed')}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <BarChart3 className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium">Similarity Threshold:</span>
                <div className="flex-1 max-w-xs">
                  <Slider
                    value={similarityThreshold}
                    onValueChange={setSimilarityThreshold}
                    max={1}
                    min={0}
                    step={0.01}
                    className="w-full"
                  />
                </div>
                <Badge variant="outline">{(similarityThreshold[0]*100).toFixed(0)}%</Badge>
              </div>
              <p className="text-xs text-gray-500">
                Adjust the threshold to control how similar records must be to show suggestions. 
                Higher values show only very similar records.
              </p>
              {!jobTableData && latestJob && (
                <div className="mt-4">
                  <Button 
                    onClick={loadJobTableData}
                    disabled={loading}
                    className="w-full bg-blue-900 hover:bg-blue-950"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Loading Tables...
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4 mr-2" />
                        Display Tables for Record-by-Record Review
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    Click to load the comparison tables and review records individually
                  </p>
                </div>
              )}
              {!jobTableData && !latestJob && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800">
                    <strong>⚠️ No job selected.</strong> Please select a reconciliation job from the dashboard to view AI suggestions.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Suggestions Dialog */}
      <Dialog open={showSuggestions} onOpenChange={setShowSuggestions}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5" />
              AI-Powered Record Suggestions
            </DialogTitle>
          </DialogHeader>

          {suggestionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Analyzing record and finding suggestions...</span>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Selected Record */}
              <div className="space-y-3">
                <h3 className="font-medium text-base">Selected Record ({selectedTable})</h3>
                <Card>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                      {selectedRecord && typeof selectedRecord === 'object' && Object.entries(selectedRecord).map(([key, value]) => (
                        <div key={key} className="flex flex-col space-y-1">
                          <span className="text-xs text-gray-500 font-medium">{key}</span>
                          <span className="truncate font-mono bg-gray-50 border rounded px-2 py-1 text-xs">
                            {formatValue(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Similar Records */}
              <div className="space-y-3">
                <h3 className="font-medium text-base">
                  Similar Records from {(() => {
                    if (similarRecords.length > 0 && similarRecords[0]?.source_table) {
                      return similarRecords[0].source_table;
                    }
                    // Fallback to the opposite table name from job data
                    if (jobTableData) {
                      const oppositeTable = selectedTable === 'table1' ? jobTableData.table2 : jobTableData.table1;
                      return oppositeTable?.name || 'marketing_customers';
                    }
                    return 'marketing_customers';
                  })()} (Threshold: {(similarityThreshold[0] * 100).toFixed(0)}%)
                </h3>
                {(() => {
                  // Filter similar records to only show those with valid data
                  const validSimilarRecords = similarRecords.filter(similar => {
                    let recordData = null;
                    
                    if (similar.record && typeof similar.record === 'object') {
                      recordData = similar.record;
                    } else if (similar.table2_data && typeof similar.table2_data === 'string') {
                      try {
                        recordData = JSON.parse(similar.table2_data);
                      } catch (e) {
                        console.error('Failed to parse table2_data:', similar.table2_data);
                      }
                    } else if (similar.table1_data && typeof similar.table1_data === 'string') {
                      try {
                        recordData = JSON.parse(similar.table1_data);
                      } catch (e) {
                        console.error('Failed to parse table1_data:', similar.table1_data);
                      }
                    }
                    
                    return recordData && typeof recordData === 'object' && Object.keys(recordData).length > 0;
                  });

                  return validSimilarRecords.length > 0 ? (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {validSimilarRecords.map((similar, idx) => (
                        <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                          {/* Header */}
                          <div className="bg-gray-50 px-4 py-2 border-b flex justify-between items-center">
                            <Badge variant="outline" className="text-sm bg-blue-50 text-blue-950 border-blue-200">
                              {(similar.similarity_score * 100).toFixed(1)}% match
                            </Badge>
                            <Badge variant="secondary" className="text-sm">
                              {similar.source_table || 'Source Table'}
                            </Badge>
                          </div>
                        
                        {/* Field Details in Grid Layout */}
                        <div className="p-4">
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {(() => {
                              // Handle different data structures
                              let recordData = null;
                              
                              // Try different possible structures
                              if (similar.record && typeof similar.record === 'object') {
                                recordData = similar.record;
                              } else if (similar.table2_data && typeof similar.table2_data === 'string') {
                                try {
                                  recordData = JSON.parse(similar.table2_data);
                                } catch (e) {
                                  console.error('Failed to parse table2_data:', similar.table2_data);
                                }
                              } else if (similar.table1_data && typeof similar.table1_data === 'string') {
                                try {
                                  recordData = JSON.parse(similar.table1_data);
                                } catch (e) {
                                  console.error('Failed to parse table1_data:', similar.table1_data);
                                }
                              }
                              
                              if (!recordData || typeof recordData !== 'object') {
                                return (
                                  <div className="col-span-full text-center text-gray-500 text-sm">
                                    No record data available for display
                                  </div>
                                );
                              }
                              
                              return Object.entries(recordData).map(([key, value]) => {
                                const currentValue = selectedRecord?.[key];
                                const isMatch = String(currentValue).toLowerCase().trim() === String(value).toLowerCase().trim();
                                
                                return (
                                  <div key={key} className="space-y-2">
                                    {/* Field Name */}
                                    <div className="text-xs font-medium text-gray-600 flex items-center gap-1">
                                      {key}
                                      {isMatch && <span className="text-green-500">✓</span>}
                                    </div>
                                    
                                    {/* Values */}
                                    <div className="space-y-1">
                                      {/* Current Value */}
                                      <div className="text-xs">
                                        <div className={`px-2 py-1 rounded text-xs font-mono border ${
                                          isMatch 
                                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                                            : 'bg-gray-50 border-gray-200 text-gray-700'
                                        }`}>
                                          {formatValue(currentValue)}
                                        </div>
                                      </div>
                                      
                                      {/* Suggested Value */}
                                      <div className="text-xs">
                                        <div className={`px-2 py-1 rounded text-xs font-mono border ${
                                          isMatch 
                                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                                            : 'bg-blue-50 border-blue-200 text-blue-950'
                                        }`}>
                                          {formatValue(value)}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500 bg-gray-50 border border-gray-200 rounded-lg">
                    <AlertCircle className="h-6 w-6 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No similar records found with the current threshold.</p>
                    <p className="text-xs">Try increasing the similarity threshold for more results.</p>
                  </div>
                );
              })()}
            </div>

              {/* AI Analysis */}
              {analysis && typeof analysis === 'object' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">AI Analysis & Suggestions</h3>
                    <Badge variant="secondary" className="flex items-center gap-1 text-sm px-3 py-1">
                      <Eye className="h-4 w-4" />
                      {((analysis.overall_confidence || 0) * 100).toFixed(0)}% confidence
                    </Badge>
                  </div>

                  {/* Analysis Summary */}
                  {analysis.analysis_summary && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-sm text-gray-700 leading-relaxed">{analysis.analysis_summary}</p>
                  </div>
                  )}

                  {/* Field Improvements */}
                  {(() => {
                    // Extract improvements from multiple possible response structures
                    let allImprovements = [];
                    
                    // Check standard improvements array
                    if (analysis.improvements && Array.isArray(analysis.improvements)) {
                      allImprovements = [...analysis.improvements];
                    }
                    
                    // Also check if analysis contains individual field objects (like account_status, full_name, etc.)
                    if (analysis && typeof analysis === 'object') {
                      Object.keys(analysis).forEach(key => {
                        if (key !== 'improvements' && key !== 'analysis_summary' && key !== 'summary' && 
                            key !== 'overall_confidence' && key !== 'confidence' && key !== 'pattern_insights' && 
                            key !== 'suggested_record' && key !== 'current_record' && key !== 'similar_records') {
                          const fieldData = analysis[key];
                          if (fieldData && typeof fieldData === 'object') {
                            // Check if this looks like a field improvement object
                            if (fieldData.current_value !== undefined || fieldData.suggested_value !== undefined || fieldData.confidence !== undefined) {
                              allImprovements.push({
                                field: key,
                                current_value: fieldData.current_value,
                                suggested_value: fieldData.suggested_value || fieldData.suggestion,
                                confidence: fieldData.confidence || 0.85,
                                reason: fieldData.reason || fieldData.explanation || 'Field improvement suggested based on similar records',
                                supporting_evidence: fieldData.supporting_evidence || fieldData.evidence
                              });
                            }
                          }
                        }
                      });
                    }
                    
                    console.log('Analysis object:', analysis);
                    console.log('Extracted improvements:', allImprovements);
                    return allImprovements;
                  })().length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-medium text-lg">Field Improvements</h4>
                      <div className="space-y-3">
                        {(() => {
                          // Extract improvements from multiple possible response structures
                          let allImprovements = [];
                          
                          // Check standard improvements array
                          if (analysis.improvements && Array.isArray(analysis.improvements)) {
                            allImprovements = [...analysis.improvements];
                          }
                          
                          // Also check if analysis contains individual field objects
                          if (analysis && typeof analysis === 'object') {
                            Object.keys(analysis).forEach(key => {
                              if (key !== 'improvements' && key !== 'analysis_summary' && key !== 'summary' && 
                                  key !== 'overall_confidence' && key !== 'confidence' && key !== 'pattern_insights' && 
                                  key !== 'suggested_record' && key !== 'current_record' && key !== 'similar_records') {
                                const fieldData = analysis[key];
                                if (fieldData && typeof fieldData === 'object') {
                                  // Check if this looks like a field improvement object
                                  if (fieldData.current_value !== undefined || fieldData.suggested_value !== undefined || fieldData.confidence !== undefined) {
                                    allImprovements.push({
                                      field: key,
                                      current_value: fieldData.current_value,
                                      suggested_value: fieldData.suggested_value || fieldData.suggestion,
                                      confidence: fieldData.confidence || 0.85,
                                      reason: fieldData.reason || fieldData.explanation || 'Field improvement suggested based on similar records',
                                      supporting_evidence: fieldData.supporting_evidence || fieldData.evidence
                                    });
                                  }
                                }
                              }
                            });
                          }
                          
                          return allImprovements;
                        })().map((improvement, idx) => (
                          <Card key={idx} className="border-l-4 border-l-green-200">
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start mb-3">
                                <span className="font-medium text-base">{improvement.field || 'Unknown Field'}</span>
                                <Badge variant="outline" className="text-sm px-2 py-1">
                                  {((improvement.confidence || 0) * 100).toFixed(0)}%
                                </Badge>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-4 mb-3">
                                <div className="space-y-1">
                                  <span className="text-xs text-gray-500 font-medium">Current:</span>
                                  <div className="font-mono bg-gray-50 border rounded p-2 text-sm">
                                    {formatValue(improvement.current_value)}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <span className="text-xs text-green-600 font-medium">Suggested:</span>
                                  <div className="font-mono bg-green-50 border border-green-200 rounded p-2 text-sm">
                                    {formatValue(improvement.suggested_value)}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="space-y-2">
                                <p className="text-sm text-gray-700">{improvement.reason}</p>
                                {improvement.supporting_evidence && (
                                  <div className="bg-blue-50 border border-blue-200 rounded p-2">
                                    <span className="text-xs font-medium text-blue-800">Evidence: </span>
                                    <span className="text-xs text-blue-950">{improvement.supporting_evidence}</span>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pattern Insights */}
                  {analysis.pattern_insights && Array.isArray(analysis.pattern_insights) && analysis.pattern_insights.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-medium text-lg">Pattern Insights</h4>
                      <div className="space-y-2">
                        {analysis.pattern_insights.map((insight, idx) => (
                          <div key={idx} className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                            <p className="text-blue-800">{insight}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}


            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSuggestions(false)}>
              Close
            </Button>
            {analysis && (analysis.improvements || Object.keys(analysis).some(key => 
              analysis[key] && typeof analysis[key] === 'object' && analysis[key].suggested_value !== undefined
            )) && (
              <Button 
                onClick={handleApplyIndividualSuggestion}
                disabled={applyingIndividual}
                className="bg-green-600 hover:bg-green-700"
              >
                {applyingIndividual ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Applying...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Apply Suggestions to Target Table
                  </>
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {jobTableData && (
        <>
          {suggestionMode === 'bulk' && (
            <Card className="mb-4">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 text-blue-950 bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Bulk Processing Mode</p>
                    <p className="text-sm mt-1">
                      The tables below are for your reference. Click "Start Bulk AI Processing" above to automatically process all records and generate suggestions for review.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Table1 First - matches job description order (crm_customers → marketing_customers) */}
            {jobTableData.table1 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <span className="break-words whitespace-normal leading-tight text-sm pr-2 font-semibold">{jobTableData.table1?.name || 'Table 1'}</span>
                    <div className="mt-1">
                      <Badge variant="secondary" className="whitespace-nowrap text-xs">
                        {(() => {
                          const data = jobTableData.table1?.data?.data || [];
                          const total = jobTableData.table1?.data?.total || data.length;
                          const startIndex = (currentPage - 1) * recordsPerPage;
                          const paginatedData = data.slice(startIndex, startIndex + recordsPerPage);
                          const actualEndIndex = startIndex + paginatedData.length;
                          return paginatedData.length > 0 
                            ? `${startIndex + 1}-${actualEndIndex} of ${total.toLocaleString()}` 
                            : `0 of ${total.toLocaleString()}`;
                        })()}
                      </Badge>
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="overflow-x-auto max-h-96">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {getColumnHeaders(jobTableData.table1?.data?.data || []).map(h => (
                            <TableHead key={h} className="text-xs px-1 py-2 min-w-0 max-w-40 break-words whitespace-normal leading-tight text-left">{h}</TableHead>
                          ))}
                          {suggestionMode === 'individual' && <TableHead className="text-xs px-1 py-2 w-20 text-center">Actions</TableHead>}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(() => {
                          const data = (jobTableData.table1?.data?.data || []).filter(record => record && typeof record === 'object');
                          const startIndex = (currentPage - 1) * recordsPerPage;
                          const endIndex = startIndex + recordsPerPage;
                          const paginatedData = data.slice(startIndex, endIndex);
                          
                          return paginatedData.map((record, idx) => (
                            <TableRow key={startIndex + idx}>
                              {getColumnHeaders(jobTableData.table1?.data?.data || []).map(h => (
                                <TableCell key={h} className="text-xs px-1 py-1 min-w-0 max-w-40">
                                  <span className="break-words whitespace-normal leading-tight block">{formatValue(record?.[h])}</span>
                                </TableCell>
                              ))}
                              {suggestionMode === 'individual' && (
                                <TableCell className="text-xs px-1 py-1 w-20 text-center">
                                  <Button variant="outline" size="sm" onClick={() => handleCheckSuggestions(record, 'table1')} className="text-xs px-2 py-1 h-8">
                                    <Sparkles className="h-3 w-3 mr-1" />Suggest
                                  </Button>
                                </TableCell>
                              )}
                            </TableRow>
                          ));
                        })()}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
            )}

            {/* Table2 Second - matches job description order (crm_customers → marketing_customers) */}
            {jobTableData.table2 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <span className="break-words whitespace-normal leading-tight text-sm pr-2 font-semibold">{jobTableData.table2?.name || 'Table 2'}</span>
                    <div className="mt-1">
                      <Badge variant="secondary" className="whitespace-nowrap text-xs">
                        {(() => {
                          const data = jobTableData.table2?.data?.data || [];
                          const total = jobTableData.table2?.data?.total || data.length;
                          const startIndex = (currentPage - 1) * recordsPerPage;
                          const paginatedData = data.slice(startIndex, startIndex + recordsPerPage);
                          const actualEndIndex = startIndex + paginatedData.length;
                          return paginatedData.length > 0 
                            ? `${startIndex + 1}-${actualEndIndex} of ${total.toLocaleString()}` 
                            : `0 of ${total.toLocaleString()}`;
                        })()}
                      </Badge>
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="overflow-x-auto max-h-96">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {getColumnHeaders(jobTableData.table2?.data?.data || []).map(h => (
                            <TableHead key={h} className="text-xs px-1 py-2 min-w-0 max-w-40 break-words whitespace-normal leading-tight text-left">{h}</TableHead>
                          ))}
                          {suggestionMode === 'individual' && <TableHead className="text-xs px-1 py-2 w-20 text-center">Actions</TableHead>}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(() => {
                          const data = (jobTableData.table2?.data?.data || []).filter(record => record && typeof record === 'object');
                          const startIndex = (currentPage - 1) * recordsPerPage;
                          const endIndex = startIndex + recordsPerPage;
                          const paginatedData = data.slice(startIndex, endIndex);
                          
                          return paginatedData.map((record, idx) => (
                            <TableRow key={startIndex + idx}>
                              {getColumnHeaders(jobTableData.table2?.data?.data || []).map(h => (
                                <TableCell key={h} className="text-xs px-1 py-1 min-w-0 max-w-40">
                                  <span className="break-words whitespace-normal leading-tight block">{formatValue(record?.[h])}</span>
                                </TableCell>
                              ))}
                              {suggestionMode === 'individual' && (
                                <TableCell className="text-xs px-1 py-1 w-20 text-center">
                                  <Button variant="outline" size="sm" onClick={() => handleCheckSuggestions(record, 'table2')} className="text-xs px-2 py-1 h-8">
                                    <Sparkles className="h-3 w-3 mr-1" />Suggest
                                  </Button>
                                </TableCell>
                              )}
                            </TableRow>
                          ));
                        })()}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
            )}

            {/* Pagination Controls */}
            {((jobTableData?.table1?.data?.total || (jobTableData?.table1?.data?.data || []).length) > recordsPerPage || 
              (jobTableData?.table2?.data?.total || (jobTableData?.table2?.data?.data || []).length) > recordsPerPage) && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-center gap-1">
                    {/* Navigation Controls */}
                    <div className="flex items-center gap-1 flex-wrap justify-center">
                      {/* First Page */}
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className="w-8 h-8 p-0"
                        title="First"
                      >
                        ««
                      </Button>

                      {/* Previous */}
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-3 h-8"
                      >
                        Prev
                      </Button>
                      
                      {/* Page numbers with smart ellipsis */}
                      <div className="flex items-center gap-1">
                        {(() => {
                          const maxData = Math.max(
                            jobTableData?.table1?.data?.total || (jobTableData?.table1?.data?.data || []).length,
                            jobTableData?.table2?.data?.total || (jobTableData?.table2?.data?.data || []).length
                          );
                          const totalPages = Math.ceil(maxData / recordsPerPage);
                          const pages = [];
                          
                          if (totalPages <= 7) {
                            // Show all if 7 or fewer pages
                            for (let i = 1; i <= totalPages; i++) {
                              pages.push({ type: 'page', value: i });
                            }
                          } else {
                            // Smart pagination with ellipsis
                            pages.push({ type: 'page', value: 1 });
                            
                            if (currentPage > 3) {
                              pages.push({ type: 'ellipsis', value: 'start' });
                            }
                            
                            const start = Math.max(2, currentPage - 1);
                            const end = Math.min(totalPages - 1, currentPage + 1);
                            
                            for (let i = start; i <= end; i++) {
                              pages.push({ type: 'page', value: i });
                            }
                            
                            if (currentPage < totalPages - 2) {
                              pages.push({ type: 'ellipsis', value: 'end' });
                            }
                            
                            if (totalPages > 1) {
                              pages.push({ type: 'page', value: totalPages });
                            }
                          }
                          
                          return pages.map((item, idx) => {
                            if (item.type === 'ellipsis') {
                              return (
                                <span key={`ellipsis-${item.value}`} className="px-2 text-gray-400 text-sm">
                                  ...
                                </span>
                              );
                            }
                            
                            return (
                              <Button
                                key={item.value}
                                variant={currentPage === item.value ? "default" : "outline"}
                                size="sm"
                                onClick={() => setCurrentPage(item.value)}
                                className="w-8 h-8 p-0 text-sm"
                              >
                                {item.value}
                              </Button>
                            );
                          });
                        })()}
                      </div>
                      
                      {/* Next */}
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          const maxData = Math.max(
                            jobTableData?.table1?.data?.total || (jobTableData?.table1?.data?.data || []).length,
                            jobTableData?.table2?.data?.total || (jobTableData?.table2?.data?.data || []).length
                          );
                          const totalPages = Math.ceil(maxData / recordsPerPage);
                          setCurrentPage(Math.min(totalPages, currentPage + 1));
                        }}
                        disabled={(() => {
                          const maxData = Math.max(
                            jobTableData?.table1?.data?.total || (jobTableData?.table1?.data?.data || []).length,
                            jobTableData?.table2?.data?.total || (jobTableData?.table2?.data?.data || []).length
                          );
                          const totalPages = Math.ceil(maxData / recordsPerPage);
                          return currentPage >= totalPages;
                        })()}
                        className="px-3 h-8"
                      >
                        Next
                      </Button>

                      {/* Last Page */}
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          const maxData = Math.max(
                            jobTableData?.table1?.data?.total || (jobTableData?.table1?.data?.data || []).length,
                            jobTableData?.table2?.data?.total || (jobTableData?.table2?.data?.data || []).length
                          );
                          const totalPages = Math.ceil(maxData / recordsPerPage);
                          setCurrentPage(totalPages);
                        }}
                        disabled={(() => {
                          const maxData = Math.max(
                            jobTableData?.table1?.data?.total || (jobTableData?.table1?.data?.data || []).length,
                            jobTableData?.table2?.data?.total || (jobTableData?.table2?.data?.data || []).length
                          );
                          const totalPages = Math.ceil(maxData / recordsPerPage);
                          return currentPage >= totalPages;
                        })()}
                        className="w-8 h-8 p-0"
                        title="Last"
                      >
                        »»
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>


        </>
      )}

      {/* Bulk Review Dialog */}
      <Dialog open={showBulkReview} onOpenChange={setShowBulkReview}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5" />
              Bulk AI Suggestions Review
            </DialogTitle>
          </DialogHeader>

          {bulkResults && (
            <div className="space-y-6">
              {/* Summary Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-blue-900">
                      {bulkResults.total_records}
                    </div>
                    <div className="text-sm text-gray-600">Total Records</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-orange-600">
                      {((1 - bulkResults.threshold_used) * 100).toFixed(0)}%
                    </div>
                    <div className="text-sm text-gray-600">Threshold Used</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-purple-600">
                      {Math.round((bulkResults.records_with_suggestions / bulkResults.total_records) * 100)}%
                    </div>
                    <div className="text-sm text-gray-600">Match Rate</div>
                  </CardContent>
                </Card>
              </div>

              {/* Suggestions List */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <CardTitle>AI Suggestions for Data Quality</CardTitle>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    Review AI-suggested improvements for empty fields, invalid formats, or data errors. These suggestions help fill missing data and fix quality issues.
                  </p>
                  {/* Important Notice */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-blue-900 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 text-sm text-blue-900">
                        <strong>AI-Powered Analysis:</strong> Suggestions focus on <strong>missing data</strong>, <strong>invalid formats</strong>, and <strong>obvious errors</strong>. 
                        Existing valid data is preserved.
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {bulkResults.suggestions?.slice(0, 20).map((suggestion, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        {/* Warning banner for low similarity */}
                        {(suggestion.similarity_percentage < 60 || suggestion.confidence === 'low') && (
                          <div className="mb-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                              <div className="flex-1 text-sm">
                                <div className="font-medium text-orange-800">⚠️ Low Confidence Match</div>
                                <p className="text-orange-700 mt-1">
                                  This match has {suggestion.similarity_percentage}% similarity. The suggested record may represent a 
                                  <strong> different entity</strong>. Please review carefully before applying.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">Record #{suggestion.source_record_id}</span>
                            <Badge variant="outline" className={
                              suggestion.confidence === 'high' ? 'bg-green-50 text-green-700' :
                              suggestion.confidence === 'medium' ? 'bg-yellow-50 text-yellow-700' :
                              'bg-red-50 text-red-700'
                            }>
                              {suggestion.similarity_percentage}% match
                            </Badge>
                            <Badge variant="secondary">{suggestion.confidence} confidence</Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Original Record */}
                          <div>
                            <h4 className="font-medium text-sm mb-2 text-gray-700">Original Record</h4>
                            <div className="bg-gray-50 rounded p-3 text-xs">
                              {Object.entries(suggestion.source_record).map(([key, value]) => (
                                <div key={key} className="flex justify-between py-1">
                                  <span className="font-medium">{key}:</span>
                                  <span className="text-gray-600">{value || 'null'}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Suggested Record */}
                          <div>
                            <h4 className="font-medium text-sm mb-2 text-green-700">Suggested Improvements</h4>
                            <div className="bg-green-50 rounded p-3 text-xs">
                              {Object.entries(suggestion.suggested_record).map(([key, value]) => {
                                const isImproved = suggestion.source_record[key] !== value;
                                return (
                                  <div key={key} className={`flex justify-between py-1 ${isImproved ? 'bg-green-100 rounded px-1' : ''}`}>
                                    <span className="font-medium">{key}:</span>
                                    <span className={isImproved ? 'text-green-800 font-medium' : 'text-gray-600'}>
                                      {value || 'null'}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* AI Suggested Improvements */}
                        {suggestion.suggested_improvements?.length > 0 && (
                          <div className="mt-3 pt-3 border-t">
                            <h5 className="text-xs font-medium text-gray-700 mb-3">✨ AI Suggestions (Missing/Invalid Data):</h5>
                            <div className="space-y-2">
                              {suggestion.suggested_improvements.map((imp, i) => {
                                const currentValue = imp.current_value;
                                const suggestedValue = imp.suggested_value;
                                
                                return (
                                  <div key={i} className="bg-green-50 border border-green-200 rounded-lg p-3">
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="text-sm font-medium text-gray-700">{imp.field}</span>
                                          <Badge variant="outline" className="text-xs bg-green-100 text-green-700">
                                            {imp.improvement_type?.replace('_', ' ') || 'Improvement'}
                                          </Badge>
                                        </div>
                                        
                                        {/* Show current vs suggested */}
                                        <div className="text-xs space-y-1 mt-2">
                                          <div className="flex items-center gap-2">
                                            <span className="text-gray-500 font-medium min-w-[60px]">Current:</span>
                                            <span className="font-mono text-red-600">
                                              {currentValue || '(empty)'}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <span className="text-gray-500 font-medium min-w-[60px]">Suggested:</span>
                                            <span className="font-mono text-green-600">
                                              {suggestedValue}
                                            </span>
                                          </div>
                                        </div>
                                        
                                        {/* Reason */}
                                        {imp.reason && (
                                          <div className="mt-2 text-xs text-gray-600 italic">
                                            💡 {imp.reason}
                                          </div>
                                        )}
                                      </div>
                                      
                                      {/* Confidence indicator */}
                                      {imp.confidence && (
                                        <div className="text-xs text-gray-500">
                                          {Math.round(imp.confidence * 100)}% confident
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        
                        {/* No suggestions message */}
                        {(!suggestion.suggested_improvements || suggestion.suggested_improvements.length === 0) && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="text-xs text-green-600 flex items-center gap-2">
                              <CheckCircle className="h-4 w-4" />
                              No improvements needed - data looks good!
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {bulkResults.suggestions?.length > 20 && (
                    <div className="mt-4 text-center text-sm text-gray-600">
                      Showing first 20 of {bulkResults.suggestions.length} suggestions
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter className="flex-col sm:flex-row gap-2">
            {/* Stats summary */}
            {bulkResults && (
              <div className="flex-1 text-sm">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-blue-100 text-blue-950">
                  <CheckCircle className="h-4 w-4" />
                  Found {bulkResults.records_with_suggestions} records with suggestions out of {bulkResults.total_records} total
                </div>
              </div>
            )}
            
            <Button variant="outline" onClick={() => setShowBulkReview(false)}>
              Close Review
            </Button>
            <Button 
              onClick={handleApplyBulkSuggestions}
              disabled={bulkApplyLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {bulkApplyLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Starting...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />  
                  Apply All Suggestions to Target Table
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              {successMessage.includes('❌') ? (
                <>
                  <AlertCircle className="h-6 w-6 text-red-600" />
                  <span className="text-red-600">Error</span>
                </>
              ) : (
                <>
                  <CheckCircle className="h-6 w-6 text-green-600" />
                  <span className="text-green-600">Success!</span>
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans leading-relaxed">
                {successMessage}
              </pre>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={() => {
                setShowSuccessDialog(false);
                // Navigate back to AI Suggestions main view
                setShowSuggestions(false);
                setShowBulkReview(false);
                setSuggestionMode('individual');
                setSelectedRecord(null);
                setBulkResults(null);
                setSuccessMessage('');
                setAnalysis(null);
                setSimilarRecords([]);
              }}
              className="w-full"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Toast notifications */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 6000,
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 8000,
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />

    </div>
  );
};

export default SuggestedCorrections;
