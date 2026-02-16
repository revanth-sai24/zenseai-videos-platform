import { useState, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
    useDataProfilingConnections,
    useDataProfilingTables,
    useConnectAndPullData,
    useDataProfilingColumns,
    useTechnicalProfiling,
    useBusinessProfiling,
    useBusinessDatasetProfiling,
    dataProfilingQueryKeys
} from './DataProfilingQueries';

// Custom hook to manage all data profiling state with TanStack Query
export const useDataProfilingState = () => {
    const queryClient = useQueryClient();
    
    // Local state for UI
    const [selectedConnection, setSelectedConnection] = useState("");
    const [selectedTable, setSelectedTable] = useState("");
    const [connectionObj, setConnectionObj] = useState(null);
    const [isProfiled, setIsProfiled] = useState(false);
    const [activeTab, setActiveTab] = useState("technical");
    const [survivorshipStatusCol, setSurvivorshipStatusCol] = useState("");
    const [survivorshipActiveVal, setSurvivorshipActiveVal] = useState("");
    const [selectedCol1, setSelectedCol1] = useState("");
    const [selectedCol2, setSelectedCol2] = useState("");
    const [selectedKpiCol, setSelectedKpiCol] = useState("");
    
    // Accordion states
    const [openAccordions, setOpenAccordions] = useState({
        recordCounts: true,
        columnProfiling: false,
        topValues: false,
        nullPercent: false,
        tableSummary: false,
        columnWiseSummary: false,
        primaryKey: false,
        matchMergeRules: false,
        survivorshipRules: false,
        duplicateDetection: false,
        crossSourceMatching: false
    });
    
    const [businessAccordions, setBusinessAccordions] = useState({
        demographicSummary: true,
        correlationAnalysis: false,
        customizableReports: false,
        proactiveInsights: false,
        issuesRecommendations: false,
        conversationalQuery: false,
        dataAnonymization: false
    });

    // Persistent state for localStorage
    const [persistedState, setPersistedState] = useState({
        selectedConnection: "",
        selectedTable: "",
        tableData: null,
        columnNames: [],
        technicalData: { summary: null, topValues: null },
        survivorshipResult: null,
        duplicatesResult: null,
        survivorshipStatusCol: "",
        survivorshipActiveVal: "",
        businessData: null,
        selectedCol1: "",
        selectedCol2: "",
        selectedKpiCol: "",
        lastUpdated: null
    });

    // TanStack Query hooks
    const connectionsQuery = useDataProfilingConnections();
    const tablesQuery = useDataProfilingTables(selectedConnection);
    const connectAndPullMutation = useConnectAndPullData();
    
    // Get table data from cache
    const tableData = queryClient.getQueryData(
        dataProfilingQueryKeys.tableData(connectionObj, selectedTable)
    );
    
    // Get columns - enable separate from technical profiling
    const [columnsEnabled, setColumnsEnabled] = useState(false);
    const columnsQuery = useDataProfilingColumns(
        tableData?.file_path, 
        { 
            enabled: columnsEnabled && !!tableData?.file_path,
            onError: (error) => {
                console.error('Columns query error:', error);
                // Don't reset columnsEnabled on error to prevent retry loops
            }
        }
    );
    
    // Technical profiling - start disabled, enable only when button clicked
    const [technicalEnabled, setTechnicalEnabled] = useState(false);
    
    const technicalProfiling = useTechnicalProfiling(
        tableData?.file_path,
        columnsQuery.data,
        { enabled: technicalEnabled && !!tableData?.file_path }
    );
    
    // Business profiling
    const businessProfilingQuery = useBusinessProfiling(
        tableData?.file_path,
        selectedCol1,
        selectedCol2,
        selectedKpiCol
    );

    // Business dataset profiling (initial profiling)
    const businessDatasetProfilingQuery = useBusinessDatasetProfiling(
        tableData?.file_path,
        '' // description can be added later if needed
    );

    // Helper functions
    const toggleAccordion = useCallback((key) => {
        setOpenAccordions(prev => ({ ...prev, [key]: !prev[key] }));
    }, []);

    const toggleBusinessAccordion = useCallback((key) => {
        setBusinessAccordions(prev => ({ ...prev, [key]: !prev[key] }));
    }, []);

    const clearAllErrors = useCallback(() => {
        // Clear any cached errors
        queryClient.resetQueries({ queryKey: ['data-profiling'] });
    }, [queryClient]);

    const handleTableChange = useCallback(async (tableName) => {
        // This function should only be called from the "Run Technical Profiling" button
        // It performs the actual API connection and data pulling
        if (tableName && selectedConnection && connectionObj) {
            try {
                const result = await connectAndPullMutation.mutateAsync({
                    connectionData: connectionObj,
                    tableName
                });
                
                
                if (result?.file_path) {
                    setIsProfiled(true);
                    // Save state after successful connection
                    const stateToSave = {
                        selectedConnection,
                        selectedTable: tableName,
                        tableData: result,
                        lastUpdated: Date.now()
                    };
                    setPersistedState(prev => ({ ...prev, ...stateToSave }));
                    localStorage.setItem('dataProfilingState', JSON.stringify({ ...persistedState, ...stateToSave }));
                }
                
                return result; // Return the result so caller can use it
            } catch (error) {
                console.error('Failed to connect and pull data:', error);
                throw error; // Re-throw so caller can handle it
            }
        }
        
        return null;
    }, [selectedConnection, connectionObj, connectAndPullMutation, persistedState]);

    // Persistent state management
    const savePersistentState = useCallback(() => {
        const stateToSave = {
            selectedConnection,
            selectedTable,
            tableData,
            columnNames: columnsQuery.data,
            technicalData: {
                summary: technicalProfiling.summary.data,
                topValues: technicalProfiling.topValues.data
            },
            survivorshipResult: technicalProfiling.survivorship.data,
            duplicatesResult: technicalProfiling.duplicates.data,
            survivorshipStatusCol,
            survivorshipActiveVal,
            businessData: businessProfilingQuery.data,
            selectedCol1,
            selectedCol2,
            selectedKpiCol,
            lastUpdated: Date.now()
        };
        
        setPersistedState(stateToSave);
        localStorage.setItem('dataProfilingState', JSON.stringify(stateToSave));
    }, [
        selectedConnection, selectedTable, tableData, columnsQuery.data,
        technicalProfiling, survivorshipStatusCol, survivorshipActiveVal,
        businessProfilingQuery.data, selectedCol1, selectedCol2, selectedKpiCol
    ]);

    const restorePersistentState = useCallback((persistedData) => {
        if (persistedData) {
            setSelectedConnection(persistedData.selectedConnection);
            setSelectedTable(persistedData.selectedTable);
            setSurvivorshipStatusCol(persistedData.survivorshipStatusCol);
            setSurvivorshipActiveVal(persistedData.survivorshipActiveVal);
            setSelectedCol1(persistedData.selectedCol1);
            setSelectedCol2(persistedData.selectedCol2);
            setSelectedKpiCol(persistedData.selectedKpiCol);
            setPersistedState(persistedData);
        }
    }, []);

    const clearPersistentState = useCallback(() => {
        const initialState = {
            selectedConnection: "",
            selectedTable: "",
            tableData: null,
            columnNames: [],
            technicalData: { summary: null, topValues: null },
            survivorshipResult: null,
            duplicatesResult: null,
            survivorshipStatusCol: "",
            survivorshipActiveVal: "",
            businessData: null,
            selectedCol1: "",
            selectedCol2: "",
            selectedKpiCol: "",
            lastUpdated: null
        };
        
        setPersistedState(initialState);
        localStorage.removeItem('dataProfilingState');
    }, []);

    // Load persistent state on mount
    useEffect(() => {
        const saved = localStorage.getItem('dataProfilingState');
        if (saved) {
            try {
                const parsedState = JSON.parse(saved);
                restorePersistentState(parsedState);
            } catch (error) {
                console.error('Failed to restore persistent state:', error);
            }
        }
    }, [restorePersistentState]);

    // Update connection object when connection changes
    useEffect(() => {
        if (selectedConnection && connectionsQuery.data) {
            const connObj = connectionsQuery.data.find(
                conn => conn.connection_name === selectedConnection
            );
            setConnectionObj(connObj || null);
        }
    }, [selectedConnection, connectionsQuery.data]);

    return {
        // State
        selectedConnection,
        setSelectedConnection,
        selectedTable,
        setSelectedTable,
        connectionObj,
        isProfiled,
        setIsProfiled,
        activeTab,
        setActiveTab,
        survivorshipStatusCol,
        setSurvivorshipStatusCol,
        survivorshipActiveVal,
        setSurvivorshipActiveVal,
        selectedCol1,
        setSelectedCol1,
        selectedCol2,
        setSelectedCol2,
        selectedKpiCol,
        setSelectedKpiCol,
        openAccordions,
        businessAccordions,
        persistedState,
        
        // Data from queries
        availableConnections: connectionsQuery.data || [],
        connections: connectionsQuery.data || [], // Alias for backwards compatibility
        availableTables: tablesQuery.data || [],
        tableData,
        columnNames: columnsQuery.data || [],
        technicalData: {
            summary: technicalProfiling.summary.data,
            topValues: technicalProfiling.topValues.data
        },
        survivorshipResult: technicalProfiling.survivorship.data,
        duplicatesResult: technicalProfiling.duplicates.data,
        businessData: businessProfilingQuery.data,
        businessDatasetData: businessDatasetProfilingQuery.data,
        
        // Loading states
        loading: {
            connections: connectionsQuery.isLoading,
            tables: tablesQuery.isLoading,
            tableData: connectAndPullMutation.isPending,
            columns: columnsQuery.isLoading,
            technical: technicalProfiling.isLoading,
            business: businessProfilingQuery.isLoading,
            businessDataset: businessDatasetProfilingQuery.isLoading,
            survivorship: technicalProfiling.survivorship.isLoading,
            duplicates: technicalProfiling.duplicates.isLoading
        },
        
        // Error states
        errors: {
            connections: connectionsQuery.error,
            tables: tablesQuery.error,
            tableData: connectAndPullMutation.error,
            columns: columnsQuery.error,
            technical: technicalProfiling.error,
            business: businessProfilingQuery.error,
            businessDataset: businessDatasetProfilingQuery.error,
            survivorship: technicalProfiling.survivorship.error,
            duplicates: technicalProfiling.duplicates.error
        },
        
        // Actions
        toggleAccordion,
        toggleBusinessAccordion,
        clearAllErrors,
        handleTableChange,
        savePersistentState,
        restorePersistentState,
        clearPersistentState,
        
        // Query utilities
        queryClient,
        setTechnicalEnabled,
        setColumnsEnabled,
        refetchConnections: connectionsQuery.refetch,
        refetchTables: tablesQuery.refetch,
        refetchColumns: columnsQuery.refetch,
        refetchTechnical: async (filePath) => {
            try {
                // Validate filePath first to prevent 400 errors
                if (!filePath) {
                    throw new Error('No file path provided for technical profiling');
                }
                
                console.log('Starting technical profiling for file:', filePath);
                
                // Step 1: Enable and fetch columns first (only if filePath is valid)
                setColumnsEnabled(true);
                
                // Wait a moment for the enabled state to propagate
                await new Promise(resolve => setTimeout(resolve, 50));
                
                // Only refetch if query is enabled and filePath is valid
                if (columnsQuery.isEnabled) {
                    console.log('Fetching columns...');
                    await columnsQuery.refetch();
                    console.log('Columns fetched:', columnsQuery.data);
                }
                
                // Step 2: Enable technical profiling queries  
                setTechnicalEnabled(true);
                console.log('Technical profiling enabled');
                
                // Step 3: Wait for the technical profiling hooks to update with new enabled state
                await new Promise(resolve => setTimeout(resolve, 100));
                
                // Step 4: Refetch summary and top values only (survivorship and duplicates will auto-run when enabled)
                console.log('Starting technical queries...');
                await Promise.all([
                    technicalProfiling.summary.refetch(),
                    technicalProfiling.topValues.refetch()
                ]);
                
                console.log('Technical profiling queries completed');
                console.log('Detected status column:', technicalProfiling.detectedStatusColumn);
            } catch (error) {
                console.error('Error in refetchTechnical:', error);
                throw error;
            }
        },
        refetchBusiness: businessProfilingQuery.refetch,
        refetchBusinessDataset: businessDatasetProfilingQuery.refetch
    };
};