"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GitMerge, ArrowRight, Zap, Clock, CheckCircle, RefreshCw } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { dataCorrectionService } from '@/lib/dataCorrectionService';
import { API_URLs } from '@/lib/apis';
import { getCachedTables, setCachedTables, clearTablesCache } from '@/lib/datarec_tableCacheUtils';

export const RecordCorrection = ({ tableName = '', onCorrectionStarted = () => {} }) => {
  const router = useRouter();
  const [tables, setTables] = useState([]);
  const [selectedTable1, setSelectedTable1] = useState('');
  const [selectedTable2, setSelectedTable2] = useState('');
  const [selectedColumnsFromTable1, setSelectedColumnsFromTable1] = useState([]);
  const [selectedColumnsFromTable2, setSelectedColumnsFromTable2] = useState([]);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(1);
  const [similarityFunctionPath, setSimilarityFunctionPath] = useState('');
  const [processingJob, setProcessingJob] = useState(null);
  const [pollInterval, setPollInterval] = useState(null);
  const [redirectCountdown, setRedirectCountdown] = useState(null);
  const [connectionErrors, setConnectionErrors] = useState([]);

  useEffect(() => { fetchTables(); }, []);
  // If a tableName prop is passed (from TableBrowser "Use in Correction"), preselect it as source
  useEffect(() => {
    if (tableName && tables.length > 0) {
      // Find the table by table_name and get its identifier
      const table = tables.find(t => (t.table_name || t.name) === tableName);
      if (table) {
        setSelectedTable1(table.table_identifier);
      }
    }
  }, [tableName, tables]);
  useEffect(() => { if (selectedTable1 && selectedTable2) fetchComparisonData(); }, [selectedTable1, selectedTable2]);

  // Custom handlers for table selection with immediate feedback
  const handleTable1Change = (value) => {
    setSelectedTable1(value);
    if (value && selectedTable2) {
      // Show immediate feedback that analysis is starting
      setComparisonLoading(true);
      setStep(1);
      setComparisonData(null);
    }
  };

  const handleTable2Change = (value) => {
    setSelectedTable2(value);
    if (value && selectedTable1) {
      // Show immediate feedback that analysis is starting
      setComparisonLoading(true);
      setStep(1);
      setComparisonData(null);
    }
  };

  const refreshTables = async () => {
    // Clear cache and fetch fresh data
    clearTablesCache();
    await fetchTables();
  };

  const fetchTables = async () => {
    try {
      setTableLoading(true);
      setError(null);
      console.log('🔄 Fetching tables for record correction...');
      
      // Check cache first
      const cached = getCachedTables();
      if (cached) {
        setTables(cached.tables);
        setConnectionErrors(cached.connectionErrors || []);
        setTableLoading(false);
        return;
      }
      
      // Fetch both connection manager tables (batch) and legacy Excel tables
      const [allConnectionTablesRes, legacyTablesRes] = await Promise.all([
        fetch(API_URLs.dc_get_all_connection_tables),
        fetch(API_URLs.dc_get_tables)
      ]);

      const allConnectionTablesData = await allConnectionTablesRes.json();
      const legacyTablesData = await legacyTablesRes.json();
      console.log('📊 All connection tables data:', allConnectionTablesData);
      console.log('📋 Legacy tables data:', legacyTablesData);

      let allTables = [];
      let connectionErrors = [];

      // Add legacy Excel tables
      if (legacyTablesData.success || Array.isArray(legacyTablesData)) {
        const legacyTables = legacyTablesData?.tables || legacyTablesData?.result || legacyTablesData?.data || legacyTablesData || [];
        const formattedLegacyTables = legacyTables.map(table => ({
          ...table,
          display_name: table.table_name || table.name,
          table_identifier: table.table_name || table.name,
          source: 'excel_upload',
          connection_name: null,
          record_count: table.record_count || table.row_count || 'Unknown'
        }));
        allTables = [...formattedLegacyTables];
        console.log(`✅ Added ${formattedLegacyTables.length} Excel tables`);
      }

      // Add connection manager tables (batch loaded) with error handling
      if (allConnectionTablesData.success && allConnectionTablesData.tables) {
        const connectionTables = allConnectionTablesData.tables.map(table => ({
          table_name: table.table_name,
          display_name: `${table.connection_name}.${table.table_name}`,
          table_identifier: `${table.connection_name}:${table.table_name}`,
          source: 'connection_manager',
          connection_name: table.connection_name,
          database: table.database,
          schema: table.schema,
          primary_key: table.suggested_primary_key || 'id',
          record_count: table.record_count || table.row_count || (table.error ? 'Error' : 'Unknown'),
          connection_status: table.error ? 'error' : 'success',
          connection_error: table.error || null,
          columns: [] // Will be fetched when needed
        }));
        allTables = [...allTables, ...connectionTables];
        console.log(`✅ Added ${connectionTables.length} connection tables from ${allConnectionTablesData.total_connections} connections`);
        
        // Collect connection errors for better user feedback with enhanced error information
        const connectionErrorsArray = [];
        if (allConnectionTablesData.connection_stats) {
          Object.entries(allConnectionTablesData.connection_stats).forEach(([connectionName, stats]) => {
            if (stats.status === 'error') {
              connectionErrorsArray.push({
                connection_name: connectionName,
                error_category: stats.error_category || 'unknown_error',
                error_message: stats.error_message || 'Unknown connection error',
                full_error: stats.full_error || '',
                resource_type: stats.type || 'unknown'
              });
            }
          });
        }
        
        // Also handle legacy format for failed connections
        const failedConnections = allConnectionTablesData.tables?.filter(table => table.error) || [];
        if (failedConnections.length > 0) {
          failedConnections.forEach(table => {
            connectionErrorsArray.push({
              connection_name: table.connection_name,
              error_category: 'legacy_error',
              error_message: table.error,
              full_error: table.error,
              resource_type: 'unknown'
            });
          });
        }
        
        setConnectionErrors(connectionErrorsArray);
      } else if (allConnectionTablesData.error) {
        console.error('❌ Failed to fetch connection tables:', allConnectionTablesData.error);
        setError(`Failed to load connection tables: ${allConnectionTablesData.error}`);
      }

      console.log(`🎯 Final tables array (${allTables.length} total):`, allTables);
      setTables(allTables);
      
      // Clear any previous errors since we successfully loaded tables
      setError(null);
      
      // Save to cache
      setCachedTables(allTables, connectionErrorsArray);
      
      // Show connection errors as warnings (not blocking errors)
      if (connectionErrorsArray.length > 0) {
        console.warn('⚠️ Some database connections failed:', connectionErrorsArray);
        // You could show a toast notification here instead of blocking the UI
      }
      
    } catch (err) { 
      console.error('❌ Error fetching tables:', err);
      setError(`Failed to load tables: ${err.message || String(err)}`); 
    } finally {
      setTableLoading(false);
    }
  };

  const fetchComparisonData = async () => {
    if (!selectedTable1 || !selectedTable2) return;
    
    try {
      setComparisonLoading(true); 
      setError(null);
      setStep(1); // Reset to step 1 while loading
      setComparisonData(null); // Clear previous comparison data
      
      console.log('🔍 Table selection debug:');
      console.log('Selected table1 identifier:', selectedTable1);
      console.log('Selected table2 identifier:', selectedTable2);
      
      // Find the selected tables to get their identifiers
      const table1 = tables.find(t => t.table_identifier === selectedTable1);
      const table2 = tables.find(t => t.table_identifier === selectedTable2);
      
      console.log('Found table1 object:', table1);
      console.log('Found table2 object:', table2);
      
      if (!table1 || !table2) {
        throw new Error('Selected tables not found');
      }
      
      console.log('Extracted table1Identifier:', table1.table_identifier);
      console.log('Extracted table2Identifier:', table2.table_identifier);
      
      // Use new endpoint that supports both connection manager and legacy tables
      const res = await fetch(API_URLs.dc_compare_connection_tables_columns, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          table1_identifier: table1.table_identifier,
          table2_identifier: table2.table_identifier
        }),
      });
      
      const d = await res.json();
      if (!res.ok) throw new Error(d?.error || 'Failed to compare tables');
      const payload = d?.comparison_data || d || {};
      setComparisonData(payload);
      setSelectedColumnsFromTable1(payload.preselected_from_table1 || []);
      setSelectedColumnsFromTable2(payload.preselected_from_table2 || []);
      setStep(2);
    } catch (err) { 
      setError(err.message || String(err)); 
      setStep(1); // Stay on step 1 if there's an error
    } finally { 
      setComparisonLoading(false); 
    }
  };

  const handleInitiateDataReconciliation = async () => {
    if (!selectedTable1 || !selectedTable2 || (selectedColumnsFromTable1.length===0 && selectedColumnsFromTable2.length===0)) { setError('Please select tables and at least one column from each table'); return; }
    
    setLoading(true); 
    setError(null); 
    setStep(3);
    
  // Show initial pending message while similarity functions are prepared in background
  setSimilarityFunctionPath('Note: The job will initially show as "Pending" while we prepare the similarity functions in the background. Once ready, it will automatically start processing.');
    
    // Get actual table identifiers for backend calls
    const table1 = tables.find(t => t.table_identifier === selectedTable1);
    const table2 = tables.find(t => t.table_identifier === selectedTable2);
    
    // For connection manager tables, use full identifier; for legacy tables, use table name
    const table1Identifier = table1?.source === 'connection_manager' ? table1.table_identifier : table1?.table_name;
    const table2Identifier = table2?.source === 'connection_manager' ? table2.table_identifier : table2?.table_name;
    
    console.log('🔍 Table selection debug:');
    console.log('Selected table1 identifier:', selectedTable1);
    console.log('Selected table2 identifier:', selectedTable2);
    console.log('Found table1 object:', table1);
    console.log('Found table2 object:', table2);
    console.log('Extracted table1Identifier:', table1Identifier);
    console.log('Extracted table2Identifier:', table2Identifier);
    
    // Create a pending job entry immediately by calling the backend
    let pendingJobId = null;
    try {
      const pendingJobRes = await fetch(API_URLs.dc_create_pending_job, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table1_name: table1Identifier,
          table2_name: table2Identifier,
          status: 'pending',
          message: 'Initializing data reconciliation process...',
          selected_columns_table1: selectedColumnsFromTable1,
          selected_columns_table2: selectedColumnsFromTable2
        }),
      });
      
      if (pendingJobRes.ok) {
        const pendingJobData = await pendingJobRes.json();
        pendingJobId = pendingJobData.job_id;
        console.log('Pending job created:', pendingJobId);
      }
    } catch (err) {
      console.log('Could not create pending job entry, will rely on background process');
    }
    
    // Do not navigate here. We will wait for the background process to confirm the job has started
    // and then redirect immediately so the user sees the queued confirmation before navigation.
    
    // Start background processing immediately in a fire-and-forget manner
    // This will continue even after navigation
    const backgroundProcess = async () => {
      try {
        console.log('Starting background processing...');
        
        // Step 1: Generate similarity function
        const res = await fetch(API_URLs.dc_generate_similarity_function, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ table1_name: table1Identifier, table2_name: table2Identifier, selected_columns_table1: selectedColumnsFromTable1, selected_columns_table2: selectedColumnsFromTable2 }),
        });
        const data = await res.json();
        
        console.log('Similarity function generation response:', data);
        console.log('Response status:', res.status, res.ok);
        
        if (res.ok && data.success) {
          console.log('Function path:', data.function_path);
          // Step 2: Start processing in background
          const allSelected = [...new Set([...selectedColumnsFromTable1, ...selectedColumnsFromTable2])];
          console.log('Starting processing with data:', {
            table1_name: table1Identifier, 
            table2_name: table2Identifier, 
            selected_columns: allSelected, 
            similarity_function_path: data.function_path,
            existing_job_id: pendingJobId
          });
          
          const processRes = await fetch(API_URLs.dc_start_similarity_processing, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              table1_name: table1Identifier, 
              table2_name: table2Identifier, 
              selected_columns: allSelected, 
              similarity_function_path: data.function_path,
              existing_job_id: pendingJobId // Pass the pending job ID to reuse
            }),
          });
          const processData = await processRes.json();
          
          console.log('Processing response:', processData);
          console.log('Processing status:', processRes.status, processRes.ok);
          
          if (processRes.ok && processData.success && processData.job_id) {
            // Background processing completed successfully
            console.log('Data reconciliation job started successfully:', processData.job_id);
            // Update UI to confirmed queued state - let countdown handle the redirect
            setSimilarityFunctionPath('Data reconciliation job queued successfully!');
          } else {
            console.error('Processing failed:', processData);
          }
        } else {
          console.error('Similarity function generation failed:', data);
        }
      } catch (err) {
        // Log error but don't show to user since they're already on jobs tab
        console.error('Background processing error:', err);
        console.error('Error details:', err.message || String(err));
      }
    };
    
    // Start the background process
    backgroundProcess();
    
    // Set loading to false and start countdown for redirect
    setTimeout(() => {
      setLoading(false);
      
      // Start countdown for redirect
      let countdown = 3;
      setRedirectCountdown(countdown);
      
      const countdownInterval = setInterval(() => {
        countdown--;
        setRedirectCountdown(countdown);
        
        if (countdown <= 0) {
          clearInterval(countdownInterval);
          router.replace('/modules/data-reconciliation');
        }
      }, 1000);
      
    }, 1500);
  };



  const resetProcess = () => { 
    setStep(1); 
    setSelectedTable1(''); 
    setSelectedTable2(''); 
    setSelectedColumnsFromTable1([]); 
    setSelectedColumnsFromTable2([]); 
    setComparisonData(null); 
    setSimilarityFunctionPath(''); 
    setError(null); 
    setRedirectCountdown(null);
    setConnectionErrors([]);
    // Clear any cached data
    localStorage.removeItem('reconciliation_tables_cache');
    // Reload tables to refresh the state
    loadTables();
  };

  const startJobPolling = (jobId) => {
    // poll job status every 2s
    const interval = setInterval(async () => {
      try {
        const res = await fetch(API_URLs.dc_get_job_status(jobId));
        const data = await res.json();
        if (!res.ok) {
          console.error('Failed to fetch job status', data);
          return;
        }
        setProcessingJob(data);
        if (data.status === 'completed' || data.status === 'failed') {
          clearInterval(interval);
          setPollInterval(null);
        }
      } catch (e) {
        console.error('Error polling job status', e);
      }
    }, 1500);
    setPollInterval(interval);
  };

  useEffect(() => {
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [pollInterval]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Step Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 sm:space-x-4 overflow-x-auto">
          {[1, 2, 3].map((stepNum) => (
            <div key={stepNum} className="flex items-center flex-shrink-0">
              <div
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNum
                    ? 'bg-blue-900 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {stepNum}
              </div>
              {stepNum < 3 && (
                <ArrowRight className="h-4 w-4 text-gray-400 mx-1 sm:mx-2 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
        <Button variant="ghost" onClick={resetProcess} className="flex-shrink-0 text-sm sm:text-base">
          Reset Process
        </Button>
      </div>

      {/* Step 1: Table Selection */}
      <Card className="w-full overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg sm:text-xl">Step 1: Select Tables to Compare</CardTitle>
              <div className="text-sm text-gray-600 mt-1">
                {tableLoading ? (
                  <span className="text-blue-900">🔄 Loading tables...</span>
                ) : tables.length > 0 ? (
                  <span className="text-green-600">✅ {tables.length} tables available</span>
                ) : (
                  <span className="text-orange-600">⚠️ No tables found</span>
                )}
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={refreshTables}
              disabled={tableLoading}
              className="flex items-center gap-1 text-xs"
            >
              <RefreshCw className={`h-3 w-3 ${tableLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 relative p-4 sm:p-6 overflow-hidden">
          
          {tableLoading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
              <div className="flex flex-col items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900"></div>
                <div className="text-sm font-medium text-gray-700">Loading available tables...</div>
                <div className="text-xs text-gray-500">Fetching from databases and Excel uploads</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2 min-w-0 overflow-hidden">
              <Label className="text-sm font-medium">Source Table</Label>
              <Select
                value={selectedTable1}
                onValueChange={handleTable1Change}
                disabled={tableLoading || comparisonLoading}
              >
                <SelectTrigger className="w-full h-12 text-left px-3 py-2 overflow-hidden">
                  <SelectValue placeholder="Select source table">
                    {selectedTable1 && (() => {
                      const table = tables.find(t => t.table_identifier === selectedTable1);
                      return table ? (
                        <span className="truncate block max-w-full" title={`${table.display_name} (${table.record_count || 'Unknown'} records) ${table.source === 'connection_manager' ? '[Database]' : '[Excel]'}`}>
                          {table.display_name} ({table.record_count || 'Unknown'} records) {table.source === 'connection_manager' ? '[Database]' : '[Excel]'}
                        </span>
                      ) : selectedTable1;
                    })()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent 
                  position="popper" 
                  side="bottom" 
                  align="start" 
                  className="w-[var(--radix-select-trigger-width)] min-w-[300px] max-w-[90vw] z-50"
                >
                  {tables.map((table, index) => (
                    <SelectItem 
                      key={`source-${table.table_identifier}-${index}`} 
                      value={table.table_identifier}
                      className="cursor-pointer p-3 min-w-0"
                      disabled={table.connection_status === 'error'}
                    >
                      <div className="flex flex-col items-start gap-1 min-w-0 w-full">
                        <div className="flex items-center gap-2 w-full">
                          <span className="font-medium text-sm truncate flex-1 block">
                            {table.display_name}
                          </span>
                          {table.connection_status === 'error' && (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded flex-shrink-0">
                              ⚠️ Error
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500 truncate w-full block">
                          ({table.record_count} records) 
                          {table.source === 'connection_manager' ? ' [Database]' : ' [Excel]'}
                          {table.connection_status === 'error' && (
                            <span className="text-red-600 ml-1">- Connection Failed</span>
                          )}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 min-w-0 overflow-hidden">
              <Label className="text-sm font-medium">Target Table</Label>
              <Select
                value={selectedTable2}
                onValueChange={handleTable2Change}
                disabled={tableLoading || comparisonLoading}
              >
                <SelectTrigger className="w-full h-12 text-left px-3 py-2 overflow-hidden">
                  <SelectValue placeholder="Select target table">
                    {selectedTable2 && (() => {
                      const table = tables.find(t => t.table_identifier === selectedTable2);
                      return table ? (
                        <span className="truncate block max-w-full" title={`${table.display_name} (${table.record_count || 'Unknown'} records) ${table.source === 'connection_manager' ? '[Database]' : '[Excel]'}`}>
                          {table.display_name} ({table.record_count || 'Unknown'} records) {table.source === 'connection_manager' ? '[Database]' : '[Excel]'}
                        </span>
                      ) : selectedTable2;
                    })()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent 
                  position="popper" 
                  side="bottom" 
                  align="start" 
                  className="w-[var(--radix-select-trigger-width)] min-w-[300px] max-w-[90vw] z-50"
                >
                  {tables.map((table, index) => (
                    <SelectItem 
                      key={`target-${table.table_identifier}-${index}`} 
                      value={table.table_identifier}
                      className="cursor-pointer p-3 min-w-0"
                      disabled={table.connection_status === 'error'}
                    >
                      <div className="flex flex-col items-start gap-1 min-w-0 w-full">
                        <div className="flex items-center gap-2 w-full">
                          <span className="font-medium text-sm truncate flex-1 block">
                            {table.display_name}
                          </span>
                          {table.connection_status === 'error' && (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded flex-shrink-0">
                              ⚠️ Error
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500 truncate w-full block">
                          ({table.record_count} records)
                          {table.source === 'connection_manager' ? ' [Database]' : ' [Excel]'}
                          {table.connection_status === 'error' && (
                            <span className="text-red-600 ml-1">- Connection Failed</span>
                          )}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading state between Step 1 and Step 2 */}
      {selectedTable1 && selectedTable2 && comparisonLoading && !comparisonData && step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Select Columns for Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-900"></div>
              <span>Comparing table schemas and analyzing column relationships...</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Column Selection */}
      {step >= 2 && comparisonData && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Select Columns for Comparison</CardTitle>
            <div className="text-sm text-gray-600 bg-amber-50 border border-amber-200 rounded-lg p-3 mt-2">
              <strong>📊 Column Selection Note:</strong> You're selecting columns based on a sample of 200 records from each table for optimal performance. 
              However, when you initiate the data reconciliation job, it will process and analyze <strong>all records</strong> in both tables for complete AI suggestions.
            </div>
            {comparisonData.column_selection_reasoning && (
              <div className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3 mt-2">
                <strong>AI Suggestion:</strong> {comparisonData.column_selection_reasoning}
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-4 p-4 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Table 1 Columns */}
              <div className="min-w-0">
                <h4 className="font-medium text-sm mb-3 truncate">
                  {comparisonData.table1.name} ({comparisonData.table1.display_record_count || comparisonData.table1.record_count} records)
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {(comparisonData.table1.columns||[]).map(column => {
                    const isCommon = (comparisonData.common_columns||[]).includes(column);
                    const isPreSelected = (comparisonData.preselected_from_table1||[]).includes(column);
                    return (
                      <label key={`t1-${column}`} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded min-w-0">
                        <input
                          type="checkbox"
                          checked={selectedColumnsFromTable1.includes(column)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedColumnsFromTable1([...selectedColumnsFromTable1, column]);
                            } else {
                              setSelectedColumnsFromTable1(selectedColumnsFromTable1.filter(c => c !== column));
                            }
                          }}
                          className="rounded flex-shrink-0"
                        />
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <Badge 
                            variant={isCommon ? "default" : isPreSelected ? "secondary" : "outline"} 
                            className="text-xs truncate max-w-[200px]"
                            title={column}
                          >
                            {column}
                          </Badge>
                          <div className="flex gap-1 flex-shrink-0">
                            {column === comparisonData.table1.primary_key && (
                              <Badge variant="outline" className="text-xs">PK</Badge>
                            )}
                            {isCommon && (
                              <Badge variant="outline" className="text-xs bg-green-50">Common</Badge>
                            )}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Table 2 Columns */}
              <div className="min-w-0">
                <h4 className="font-medium text-sm mb-3 truncate">
                  {comparisonData.table2.name} ({comparisonData.table2.display_record_count || comparisonData.table2.record_count} records)
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {(comparisonData.table2.columns||[]).map(column => {
                    const isCommon = (comparisonData.common_columns||[]).includes(column);
                    const isPreSelected = (comparisonData.preselected_from_table2||[]).includes(column);
                    return (
                      <label key={`t2-${column}`} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded min-w-0">
                        <input
                          type="checkbox"
                          checked={selectedColumnsFromTable2.includes(column)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedColumnsFromTable2([...selectedColumnsFromTable2, column]);
                            } else {
                              setSelectedColumnsFromTable2(selectedColumnsFromTable2.filter(c => c !== column));
                            }
                          }}
                          className="rounded flex-shrink-0"
                        />
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <Badge 
                            variant={isCommon ? "default" : isPreSelected ? "secondary" : "outline"} 
                            className="text-xs truncate max-w-[200px]"
                            title={column}
                          >
                            {column}
                          </Badge>
                          <div className="flex gap-1 flex-shrink-0">
                            {column === comparisonData.table2.primary_key && (
                              <Badge variant="outline" className="text-xs">PK</Badge>
                            )}
                            {isCommon && (
                              <Badge variant="outline" className="text-xs bg-green-50">Common</Badge>
                            )}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-950">
                Found {comparisonData.common_columns.length} common columns between the selected tables. 
                You can select any columns from either table for comparison. Common columns and AI-suggested columns are pre-selected.
              </p>
            </div>

            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-700">
                <strong>🚀 Processing Scope:</strong> Once initiated, the job will process <strong>all {comparisonData.table1.record_count || 0} records from {comparisonData.table1.name}</strong> and 
                <strong> all {comparisonData.table2.record_count || 0} records from {comparisonData.table2.name}</strong> to generate comprehensive AI suggestions and similarity analysis.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={handleInitiateDataReconciliation}
                disabled={(selectedColumnsFromTable1.length === 0 && selectedColumnsFromTable2.length === 0) || loading}
                className="flex items-center gap-2"
              >
                <Zap className="w-4 h-4" />
                Initiate Data Reconciliation
              </Button>
              <span className="text-sm text-gray-500">
                {selectedColumnsFromTable1.length + selectedColumnsFromTable2.length} columns selected
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Data Reconciliation Processing */}
      {step >= 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Data Reconciliation Processing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === 3 && loading ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-900"></div>
                  <span>Queuing data reconciliation job...</span>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">
                      Job Queued Successfully!
                    </span>
                  </div>
                  <p className="text-sm text-green-700 mt-1">
                    Your data reconciliation job has been queued and will start processing in the background. 
                    Redirecting to Dashboard in 3 seconds...
                  </p>
                  <p className="text-xs text-green-600 mt-2">
                    💫 The job will show as "Pending" initially while similarity functions are prepared, then automatically begin processing.
                  </p>
                </div>
              </div>
            ) : step === 3 && !loading ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">
                      Job Queued Successfully!
                    </span>
                  </div>
                  <p className="text-sm text-green-700 mt-1">
                    ✅ Your data reconciliation job is now processing in the background.
                  </p>
                  {redirectCountdown !== null && redirectCountdown > 0 ? (
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="h-4 w-4 text-blue-900" />
                      <p className="text-sm text-blue-950">
                        Redirecting to Dashboard in {redirectCountdown} second{redirectCountdown !== 1 ? 's' : ''}...
                      </p>
                    </div>
                  ) : redirectCountdown === 0 ? (
                    <p className="text-sm text-blue-950 mt-2">
                      🔄 Redirecting now...
                    </p>
                  ) : null}
                  <p className="text-xs text-green-600 mt-2">
                    💫 The job will show as "Pending" initially while similarity functions are prepared, then automatically begin processing.
                  </p>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* Processing Status */}
      {processingJob && (
        <Card>
          <CardHeader>
            <CardTitle>Processing Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status: {processingJob.status}</span>
                <Badge variant={processingJob.status === 'completed' ? 'default' : 'secondary'}>
                  {processingJob.progress}% Complete
                </Badge>
              </div>
              <Progress value={processingJob.progress} className="h-2" />
            </div>
            
            {processingJob.status === 'completed' && (
              <p className="text-sm text-green-700">
                ✅ Processing completed! Check the Suggestions tab for results.
              </p>
            )}
            
            {processingJob.error_message && (
              <p className="text-sm text-red-700">
                ❌ Error: {processingJob.error_message}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
    </div>
  );
  
}

export default RecordCorrection;
