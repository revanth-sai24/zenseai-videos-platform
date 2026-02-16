"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Database, AlertCircle, Loader2, Zap, ArrowRight } from 'lucide-react';
import { API_URLs } from '@/lib/apis';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function TableReconciliation() {
  const router = useRouter();
  
  // State for connections and tables
  const [connections, setConnections] = useState([]);
  const [uploadedTables, setUploadedTables] = useState([]);
  const [sourceConnection, setSourceConnection] = useState('');
  const [targetConnection, setTargetConnection] = useState('');
  const [sourceTables, setSourceTables] = useState([]);
  const [targetTables, setTargetTables] = useState([]);
  const [sourceTable, setSourceTable] = useState('');
  const [targetTable, setTargetTable] = useState('');
  
  // NEW: Column selection state
  const [step, setStep] = useState(1); // 1 = Select Tables, 2 = Select Columns, 3 = Processing
  const [comparisonData, setComparisonData] = useState(null);
  const [selectedColumnsFromTable1, setSelectedColumnsFromTable1] = useState([]);
  const [selectedColumnsFromTable2, setSelectedColumnsFromTable2] = useState([]);
  const [loadingComparison, setLoadingComparison] = useState(false);
  
  // Loading states
  const [loadingConnections, setLoadingConnections] = useState(false);
  const [loadingSourceTables, setLoadingSourceTables] = useState(false);
  const [loadingTargetTables, setLoadingTargetTables] = useState(false);
  const [startingReconciliation, setStartingReconciliation] = useState(false);
  
  // Constants
  const UPLOADED_FILES_CONNECTION = 'UPLOADED_FILES';

  // Fetch all connections and uploaded files on mount
  useEffect(() => {
    fetchConnections();
    fetchUploadedTables();
  }, []);

  // Fetch source tables when source connection changes
  useEffect(() => {
    if (sourceConnection) {
      fetchSourceTables();
    } else {
      setSourceTables([]);
      setSourceTable('');
    }
  }, [sourceConnection]);

  // Fetch target tables when target connection changes
  useEffect(() => {
    if (targetConnection) {
      fetchTargetTables();
    } else {
      setTargetTables([]);
      setTargetTable('');
    }
  }, [targetConnection]);

  // NEW: Fetch column comparison when both tables are selected
  useEffect(() => {
    if (sourceTable && targetTable && step === 1 && !comparisonData) {
      fetchColumnComparison();
    }
  }, [sourceTable, targetTable, step]);

  const handleContinueToColumnSelection = () => {
    if (comparisonData) {
      // Already have comparison data, just advance
      setStep(2);
    } else if (sourceTable && targetTable) {
      // Need to fetch comparison data
      fetchColumnComparison();
    }
  };

  // NEW: Fetch column comparison data
  const fetchColumnComparison = async () => {
    try {
      setLoadingComparison(true);
      
      const table1Identifier = sourceConnection.startsWith(UPLOADED_FILES_CONNECTION + ':')
        ? sourceTable 
        : `${sourceConnection}:${sourceTable}`;
      
      const table2Identifier = targetConnection.startsWith(UPLOADED_FILES_CONNECTION + ':')
        ? targetTable 
        : `${targetConnection}:${targetTable}`;

      const response = await axios.post(API_URLs.dc_compare_connection_tables_columns, {
        table1_identifier: table1Identifier,
        table2_identifier: table2Identifier
      });

      if (response.data.success) {
        const compData = response.data.comparison_data;
        setComparisonData(compData);
        
        // Pre-select suggested columns
        setSelectedColumnsFromTable1(compData.preselected_from_table1 || []);
        setSelectedColumnsFromTable2(compData.preselected_from_table2 || []);
        
        // Move to step 2 (column selection)
        setStep(2);
      } else {
        toast.error(response.data.error || 'Failed to compare table columns');
      }
    } catch (error) {
      console.error('Error comparing table columns:', error);
      toast.error('Error comparing table columns');
    } finally {
      setLoadingComparison(false);
    }
  };

  const fetchConnections = async () => {
    setLoadingConnections(true);
    try {
      const response = await axios.get(API_URLs.dc_get_connections);
      if (response.data.success) {
        setConnections(response.data.connections || []);
      } else {
        toast.error('Failed to load connections');
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
      toast.error('Error loading connections');
    } finally {
      setLoadingConnections(false);
    }
  };

  const fetchUploadedTables = async () => {
    try {
      const response = await axios.get(API_URLs.dc_get_tables);
      if (response.data.success) {
        setUploadedTables(response.data.tables || []);
      }
    } catch (error) {
      console.error('Error fetching uploaded tables:', error);
      // Don't show error toast - uploaded files are optional
    }
  };

  const fetchSourceTables = async () => {
    setLoadingSourceTables(true);
    try {
      // If an uploaded file is selected (format: UPLOADED_FILES:tablename)
      if (sourceConnection.startsWith(UPLOADED_FILES_CONNECTION + ':')) {
        const tableName = sourceConnection.split(':')[1];
        setSourceTables([{ table_name: tableName }]);
        setSourceTable(tableName); // Auto-select the table
        setLoadingSourceTables(false);
        return;
      }
      
      const response = await axios.get(
        API_URLs.dc_get_connection_tables(sourceConnection)
      );
      if (response.data.success) {
        setSourceTables(response.data.tables || []);
      } else {
        toast.error('Failed to load source tables');
      }
    } catch (error) {
      console.error('Error fetching source tables:', error);
      toast.error('Error loading source tables');
    } finally {
      setLoadingSourceTables(false);
    }
  };

  const fetchTargetTables = async () => {
    setLoadingTargetTables(true);
    try {
      // If an uploaded file is selected (format: UPLOADED_FILES:tablename)
      if (targetConnection.startsWith(UPLOADED_FILES_CONNECTION + ':')) {
        const tableName = targetConnection.split(':')[1];
        setTargetTables([{ table_name: tableName }]);
        setTargetTable(tableName); // Auto-select the table
        setLoadingTargetTables(false);
        return;
      }
      
      const response = await axios.get(
        API_URLs.dc_get_connection_tables(targetConnection)
      );
      if (response.data.success) {
        setTargetTables(response.data.tables || []);
      } else {
        toast.error('Failed to load target tables');
      }
    } catch (error) {
      console.error('Error fetching target tables:', error);
      toast.error('Error loading target tables');
    } finally {
      setLoadingTargetTables(false);
    }
  };

  // view handlers removed because they did not fetch or display actual data

  const handleStartReconciliation = async () => {
    // Validate inputs
    if (!sourceConnection || !sourceTable || !targetConnection || !targetTable) {
      toast.error('Please select both source and target connections and tables');
      return;
    }

    if (sourceConnection === targetConnection && sourceTable === targetTable) {
      toast.error('Source and target must be different');
      return;
    }

  setStartingReconciliation(true);
  // show a loading toast that we'll update on success/failure
  const toastId = toast.loading('Starting reconciliation — preparing job...');

  try {
      // Create identifiers based on connection type
      // For uploaded files (format: UPLOADED_FILES:tablename), use just the table name
      // For database connections, use connection:table format
      const table1Identifier = sourceConnection.startsWith(UPLOADED_FILES_CONNECTION + ':')
        ? sourceTable 
        : `${sourceConnection}:${sourceTable}`;
      
      const table2Identifier = targetConnection.startsWith(UPLOADED_FILES_CONNECTION + ':')
        ? targetTable 
        : `${targetConnection}:${targetTable}`;

      // Step 1: Create pending job
      const pendingJobResponse = await axios.post(API_URLs.dc_create_pending_job, {
        table1_name: table1Identifier,
        table2_name: table2Identifier,
        message: 'Initializing table reconciliation process...'
      });

      if (!pendingJobResponse.data.success) {
        throw new Error(pendingJobResponse.data.error || 'Failed to create reconciliation job');
      }

      const jobId = pendingJobResponse.data.job_id;
      
      // Update toast to success and redirect - backend will process in background
      toast.success('Reconciliation started — processing in background. Redirecting to dashboard...', { id: toastId, duration: 3500 });

      // Redirect to dashboard immediately
      setTimeout(() => {
        router.push('/modules/data-reconciliation');
      }, 1000);

      // Continue processing in background (don't await these)
      // The job will show as "Pending" in the dashboard until processing completes
      processReconciliationInBackground(
        table1Identifier, 
        table2Identifier, 
        jobId, 
        selectedColumnsFromTable1, 
        selectedColumnsFromTable2
      );

    } catch (error) {
      console.error('Error starting reconciliation:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to start reconciliation';
      // update loading toast to error
      toast.error(`Failed to start reconciliation: ${errorMessage}`, { id: toastId, duration: 6000 });
    } finally {
      setStartingReconciliation(false);
    }
  };

  // Background processing function (fire and forget)
  const processReconciliationInBackground = async (table1Identifier, table2Identifier, jobId, columnsTable1, columnsTable2) => {
    try {
      // Use the columns selected by the user
      const selectedColumnsTable1 = columnsTable1 || [];
      const selectedColumnsTable2 = columnsTable2 || [];

      // Step 2: Generate similarity function
      const similarityResponse = await axios.post(API_URLs.dc_generate_similarity_function, {
        table1_name: table1Identifier,
        table2_name: table2Identifier,
        selected_columns_table1: selectedColumnsTable1,
        selected_columns_table2: selectedColumnsTable2
      });

      if (!similarityResponse.data.success) {
        console.error('Failed to generate similarity function');
        return;
      }

      const similarityFunctionPath = similarityResponse.data.function_path;

      // Step 4: Start similarity processing
      await axios.post(API_URLs.dc_start_similarity_processing, {
        table1_name: table1Identifier,
        table2_name: table2Identifier,
        selected_columns: [...new Set([...selectedColumnsTable1, ...selectedColumnsTable2])],
        similarity_function_path: similarityFunctionPath,
        existing_job_id: jobId
      });

      console.log('Background reconciliation processing started successfully');
    } catch (error) {
      console.error('Error in background processing:', error);
      // Don't show error to user as they've already been redirected
    }
  };

  const handleReset = () => {
    setSourceConnection('');
    setTargetConnection('');
    setSourceTable('');
    setTargetTable('');
    setSourceTables([]);
    setTargetTables([]);
    // Also reset step and comparison data
    setStep(1);
    setComparisonData(null);
    setSelectedColumnsFromTable1([]);
    setSelectedColumnsFromTable2([]);
  };

  const canStartReconciliation = sourceConnection && sourceTable && targetConnection && targetTable &&
    !(sourceConnection === targetConnection && sourceTable === targetTable);

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Select source and target connections and tables to start data reconciliation. 
          You can reconcile between database tables or uploaded Excel files.
          The system will automatically match and compare records between the two tables.
        </AlertDescription>
      </Alert>

      {/* Step 1: Source Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Step 1: Select Source Connection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source Connection
              </label>
              <select
                value={sourceConnection}
                onChange={(e) => setSourceConnection(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                disabled={loadingConnections}
              >
                <option value="">Select source connection</option>
                {/* Uploaded Tables - shown directly */}
                {uploadedTables.length > 0 && (
                  <>
                    <option disabled className="font-bold bg-gray-100">📁 Uploaded Files</option>
                    {uploadedTables.map((table) => (
                      <option 
                        key={`uploaded_${table.table_name}`} 
                        value={`${UPLOADED_FILES_CONNECTION}:${table.table_name}`}
                        style={{ paddingLeft: '20px' }}
                      >
                        {table.table_name}
                      </option>
                    ))}
                    <option disabled>─────────────────────</option>
                  </>
                )}
                {/* Database Connections */}
                {connections.length > 0 && (
                  <option disabled className="font-bold bg-gray-100">🔗 Database Connections</option>
                )}
                {connections.map((conn) => (
                  <option key={conn.connection_name} value={conn.connection_name} style={{ paddingLeft: '20px' }}>
                    {conn.connection_name} ({conn.resource_type})
                  </option>
                ))}
              </select>
            </div>
            {/* Only show table selector for database connections, not uploaded files */}
            {!sourceConnection.startsWith(UPLOADED_FILES_CONNECTION + ':') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source Table
              </label>
              <select
                value={sourceTable}
                onChange={(e) => setSourceTable(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                disabled={!sourceConnection || loadingSourceTables}
              >
                <option value="">
                  {loadingSourceTables ? 'Loading tables...' : 'Select source table'}
                </option>
                {sourceTables.map((table) => (
                  <option key={table.table_name} value={table.table_name}>
                    {table.table_name}
                  </option>
                ))}
              </select>
            </div>
            )}
          </div>
          {/* Removed "View Source Table" control — preview not implemented */}
        </CardContent>
      </Card>

      {/* Step 2: Target Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Step 2: Select Target Connection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Connection
              </label>
              <select
                value={targetConnection}
                onChange={(e) => setTargetConnection(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                disabled={loadingConnections}
              >
                <option value="">Select target connection</option>
                {/* Uploaded Tables - shown directly */}
                {uploadedTables.length > 0 && (
                  <>
                    <option disabled className="font-bold bg-gray-100">📁 Uploaded Files</option>
                    {uploadedTables.map((table) => (
                      <option 
                        key={`uploaded_${table.table_name}`} 
                        value={`${UPLOADED_FILES_CONNECTION}:${table.table_name}`}
                        style={{ paddingLeft: '20px' }}
                      >
                        {table.table_name}
                      </option>
                    ))}
                    <option disabled>─────────────────────</option>
                  </>
                )}
                {/* Database Connections */}
                {connections.length > 0 && (
                  <option disabled className="font-bold bg-gray-100">🔗 Database Connections</option>
                )}
                {connections.map((conn) => (
                  <option key={conn.connection_name} value={conn.connection_name} style={{ paddingLeft: '20px' }}>
                    {conn.connection_name} ({conn.resource_type})
                  </option>
                ))}
              </select>
            </div>
            {/* Only show table selector for database connections, not uploaded files */}
            {!targetConnection.startsWith(UPLOADED_FILES_CONNECTION + ':') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Table
              </label>
              <select
                value={targetTable}
                onChange={(e) => setTargetTable(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
                disabled={!targetConnection || loadingTargetTables}
              >
                <option value="">
                  {loadingTargetTables ? 'Loading tables...' : 'Select target table'}
                </option>
                {targetTables.map((table) => (
                  <option key={table.table_name} value={table.table_name}>
                    {table.table_name}
                  </option>
                ))}
              </select>
            </div>
            )}
          </div>
          {/* Removed "View Target Table" control — preview not implemented */}
        </CardContent>
      </Card>

      {/* Step 3: Column Selection */}
      {step === 2 && comparisonData && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Select Columns for Comparison</CardTitle>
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
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        {step === 2 && (
          <Button 
            variant="outline" 
            onClick={() => {
              setStep(1);
              // Don't clear comparison data - keep it for when user comes back
            }}
            disabled={startingReconciliation}
          >
            <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
            Back to Table Selection
          </Button>
        )}
        <Button variant="outline" onClick={handleReset} disabled={startingReconciliation}>
          Reset
        </Button>
        {step === 1 ? (
          <Button
            className="bg-blue-900 hover:bg-blue-950 text-white"
            onClick={handleContinueToColumnSelection}
            disabled={!canStartReconciliation || loadingComparison}
          >
            {loadingComparison ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing Columns...
              </>
            ) : (
              <>
                Continue to Column Selection
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        ) : (
          <Button
            className="bg-blue-900 hover:bg-blue-950 text-white flex items-center gap-2"
            onClick={handleStartReconciliation}
            disabled={(selectedColumnsFromTable1.length === 0 && selectedColumnsFromTable2.length === 0) || startingReconciliation}
          >
            {startingReconciliation ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Starting Reconciliation...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Initiate Data Reconciliation 
                ({selectedColumnsFromTable1.length + selectedColumnsFromTable2.length} columns selected)
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
