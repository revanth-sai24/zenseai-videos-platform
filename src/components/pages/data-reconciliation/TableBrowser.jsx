"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Database, Key, Eye, RefreshCw, ArrowRight, Trash2, Cable } from 'lucide-react';
import { API_URLs } from '@/lib/apis';

export default function TableBrowser({ onSelectTable, refreshTrigger, onTablesLoaded }) {
  const [connections, setConnections] = useState([]);
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showTableData, setShowTableData] = useState(false);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState({ show: false, table: null });
  const [deletingTable, setDeletingTable] = useState(null);

  // Load connections on component mount
  useEffect(() => { 
    fetchConnections(); 
  }, []);
  
  // Load tables when connection changes or refresh is triggered
  useEffect(() => { 
    if (selectedConnection) {
      fetchTablesFromConnection();
    } else {
      setTables([]);
      if (typeof onTablesLoaded === 'function') {
        onTablesLoaded([]);
      }
    }
  }, [selectedConnection, refreshTrigger]);

  async function fetchConnections(){
    try{
      setConnectionsLoading(true);
      setError(null);
      const res = await fetch(API_URLs.dc_get_connections);
      const data = await res.json();

      if (data.success && data.connections) {
        setConnections(data.connections);
      } else {
        setConnections([]);
        // Don't show error UI, just log the issue
        console.warn('Database connections not available:', data.error || 'Failed to fetch connections');
      }
    }catch(e){ 
      console.warn('Database connections not available:', e); 
      // Don't show error UI for connection issues, just set empty state
      setConnections([]);
    }
    finally{ setConnectionsLoading(false); }
  }

  async function fetchTablesFromConnection(){
    if (!selectedConnection) return;
    
    try{
      setLoading(true);
      setError(null);
      const res = await fetch(API_URLs.dc_get_connection_tables(selectedConnection));
      const data = await res.json();

      if (data.success && data.tables) {
        // Transform connection manager table format to expected format
        const formattedTables = data.tables.map(table => ({
          table_name: table.table_name,
          name: table.table_name,
          primary_key: table.suggested_primary_key || 'id',
          primaryKey: table.suggested_primary_key || 'id',
          columns: [],  // Will be fetched separately if needed
          connection_name: table.connection_name,
          database: table.database,
          schema: table.schema,
          created_at: new Date().toISOString(), // Mock created_at since connection manager doesn't provide it
          source: 'connection_manager'
        }));
        
        setTables(formattedTables);
        if (typeof onTablesLoaded === 'function') {
          onTablesLoaded(formattedTables);
        }
      } else {
        setTables([]);
        // Provide more specific error messages based on the error type
        let errorMessage = data.error || 'Failed to fetch tables';
        
        if (errorMessage.includes('not found')) {
          errorMessage = `Connection "${selectedConnection}" not found or inactive`;
        } else if (errorMessage.includes('Database or schema not found')) {
          errorMessage = `Database or schema configuration missing for this connection`;
        } else if (errorMessage.includes('does not support table browsing')) {
          errorMessage = `Connection type does not support table browsing (file-based storage)`;
        } else if (errorMessage.includes('Failed to connect')) {
          errorMessage = `Cannot connect to database - check credentials and network`;
        } else if (errorMessage.includes('Authentication')) {
          errorMessage = `Authentication failed - check username/password`;
        } else if (errorMessage.includes('tuple index out of range')) {
          errorMessage = `Database connection configuration error - missing required parameters`;
        }
        
        setError(errorMessage);
        if (typeof onTablesLoaded === 'function') {
          onTablesLoaded([]);
        }
      }
    }catch(e){ 
      console.error(e); 
      let errorMessage = 'Failed to load tables from connection';
      
      // Handle specific network/fetch errors
      if (e.name === 'TypeError' && e.message.includes('fetch')) {
        errorMessage = 'Network error - cannot reach the server';
      } else if (e.message.includes('500')) {
        errorMessage = 'Server error - please check server logs';
      } else if (e.message.includes('timeout')) {
        errorMessage = 'Connection timeout - server may be slow or unreachable';
      }
      
      setError(errorMessage); 
      setTables([]);
      if (typeof onTablesLoaded === 'function') {
        onTablesLoaded([]);
      }
    }
    finally{ setLoading(false); }
  }

  // Legacy function for backward compatibility (for uploaded Excel tables)
  async function fetchLegacyTables(){
    try{
      setLoading(true);
      setError(null);
      const res = await fetch(API_URLs.dc_get_tables);
      const data = await res.json();

      // Normalize response to array of tables
      let list = [];
      if (!data) list = [];
      else if (Array.isArray(data)) list = data;
      else if (Array.isArray(data.tables)) list = data.tables;
      else if (Array.isArray(data.result)) list = data.result;
      else if (Array.isArray(data.data)) list = data.data;
      else list = [];

      // Mark as legacy tables
      const legacyTables = list.map(table => ({
        ...table,
        source: 'excel_upload'
      }));

      return legacyTables;
    }catch(e){ 
      console.error(e); 
      return [];
    }
  }

  async function fetchTableData(tableName){
    try{
      setLoading(true);
      setError(null);
      
      // Find the table to determine its source
      const table = tables.find(t => (t.table_name || t.name) === tableName);
      
      if (table?.source === 'connection_manager' && table.connection_name) {
        // Fetch columns from connection manager
        const columnsRes = await fetch(API_URLs.dc_get_table_columns_from_connection(table.connection_name, tableName));
        const columnsData = await columnsRes.json();
        
        if (columnsData.success) {
          setTableData({
            info: {
              table_name: tableName,
              connection_name: table.connection_name,
              database: table.database,
              schema: table.schema,
              primary_key: table.primary_key,
              columns: columnsData.columns.map(col => col.name),
              record_count: 'Available in Connection Manager',
              source: 'connection_manager'
            },
            data: [], // Connection manager tables don't show data preview for security
            total: 'N/A',
            displayed: 0,
            note: `Table "${tableName}" is available in the connection manager. This table has ${columnsData.columns.length} columns and can be used in data reconciliation. Data preview is not available for security reasons.`
          });
        } else {
          let errorMessage = columnsData.error || 'Failed to fetch table columns';
          
          // Provide more specific error messages
          if (errorMessage.includes('Connection') && errorMessage.includes('not found')) {
            errorMessage = `Connection "${table.connection_name}" not found or inactive`;
          } else if (errorMessage.includes('Failed to connect')) {
            errorMessage = `Cannot connect to database - check connection credentials`;
          } else if (errorMessage.includes('does not support')) {
            errorMessage = `Connection type does not support table operations`;
          } else if (errorMessage.includes('Database or schema not found')) {
            errorMessage = `Table "${tableName}" not found in the database schema`;
          }
          
          throw new Error(errorMessage);
        }
      } else {
        // Legacy table handling (Excel uploads)
        // Try table info endpoint first to get full metadata
        const infoRes = await fetch(API_URLs.dc_get_table_info(tableName));
        const info = await infoRes.json();

        // Fetch only top 50 records
        const dataRes = await fetch(API_URLs.dc_get_table_data(tableName, 0, 50));
        const d = await dataRes.json();

        // Normalize table data shape
        const tableDataObj = d?.data || d || {};
        const records = tableDataObj.data || tableDataObj.rows || tableDataObj || [];
        
        // Ensure we only show top 50 records
        const limitedRecords = Array.isArray(records) ? records.slice(0, 50) : [];

        setTableData({
          info: {
            ...(info.table_info || info || {}),
            source: 'excel_upload'
          },
          data: limitedRecords,
          total: tableDataObj.total || tableDataObj.total_records || (Array.isArray(tableDataObj) ? tableDataObj.length : 0),
          displayed: limitedRecords.length,
        });
      }
    }catch(e){ 
      console.error(e); 
      let errorMessage = String(e);
      
      // Clean up error message for display
      if (errorMessage.startsWith('Error: ')) {
        errorMessage = errorMessage.substring(7);
      }
      
      // Handle specific error types
      if (errorMessage.includes('fetch')) {
        errorMessage = 'Network error - cannot reach the server';
      } else if (errorMessage.includes('500')) {
        errorMessage = 'Server error - please check server logs';
      } else if (errorMessage.includes('404')) {
        errorMessage = `Table "${tableName}" not found`;
      }
      
      setError(errorMessage); 
    }
    finally{ setLoading(false); }
  }

  const handleViewTable = async (tableName) => {
    // Immediately open the dialog and show loading state while data is fetched
    setSelectedTable(tableName);
    setTableData(null);
    setShowTableData(true);
    await fetchTableData(tableName);
  };

  const handleDeleteTable = async (tableName) => {
    try {
      setDeletingTable(tableName);
      setDeleteConfirmModal({ show: false, table: null });
      
      const response = await fetch(API_URLs.dc_delete_table(tableName), {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete table from database');
      }

      // Refresh the tables list after successful deletion
      fetchTables();
      
      console.log(`Table ${tableName} deleted from database successfully`);
      
    } catch (error) {
      console.error('Error deleting table:', error);
      setError(`Failed to delete table: ${error.message}`);
    } finally {
      setDeletingTable(null);
    }
  };



  const getSelectedTableInfo = () => {
    return tables.find(t => t.table_name === selectedTable) || tables.find(t => t.name === selectedTable) || null;
  };

  if (loading && tables.length === 0) {
    return (
      <div className="space-y-6">
        {/* Connection Selection - Keep visible during loading */}
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-gray-800">
              <Cable className="h-5 w-5 text-gray-600" />
              Database Connection
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <Select 
                  value={selectedConnection || ''} 
                  onValueChange={setSelectedConnection}
                  disabled={connectionsLoading || loading}
                >
                  <SelectTrigger className="bg-white border-gray-300 focus:border-gray-500 focus:ring-gray-200">
                    <SelectValue placeholder={connectionsLoading ? "🔄 Loading connections..." : "🔗 Select a database connection"} />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-300 shadow-lg">
                    {connections.map((connection, index) => (
                      <SelectItem key={`connection-${connection.connection_name}-${index}`} value={connection.connection_name}>
                        <div className="flex items-center gap-3 py-1">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                            <Database className="h-4 w-4 text-gray-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-800">{connection.connection_name}</div>
                            <div className="text-xs text-gray-500">
                              {connection.resource_type} • {connection.database || 'Default'}/{connection.schema || 'Public'}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={fetchConnections} 
                variant="outline" 
                size="sm" 
                disabled={connectionsLoading || loading}
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                <RefreshCw className={`h-4 w-4 ${connectionsLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            {selectedConnection && (
              <div className="mt-3 flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-600 font-medium">✓ Connected</span>
                <span className="text-gray-500">to {selectedConnection}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Loading State */}
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-gray-800">
              <Database className="h-5 w-5 text-gray-600" />
              Loading Tables
            </CardTitle>
          </CardHeader>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center space-y-6">
              {/* Enhanced Loader Animation */}
              <div className="relative">
                <div className="w-16 h-16 border-4 border-blue-100 rounded-full animate-spin border-t-blue-900"></div>
                <div className="absolute inset-0 w-16 h-16 border-4 border-transparent rounded-full animate-ping border-t-blue-800"></div>
              </div>
              
              {/* Loading Text */}
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold text-gray-800">
                  🔄 Loading Tables from {selectedConnection}
                </h3>
                <p className="text-sm text-gray-600 max-w-md">
                  Please wait while we fetch the available tables from your database connection. 
                  This may take a few moments depending on the number of tables.
                </p>
              </div>

              {/* Progress Dots */}
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-blue-900 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-900 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-blue-900 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>

              {/* Loading Tips */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200 max-w-md">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                    <svg className="w-3 h-3 text-blue-900" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-800 mb-1">💡 Tip</p>
                    <p className="text-xs text-blue-950">
                      Large databases may take longer to load. You can refresh the connection if it takes too long.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Connection Selection */}
      <Card className="border-gray-200 shadow-sm overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-gray-800 text-lg sm:text-xl">
            <Cable className="h-5 w-5 text-gray-600 flex-shrink-0" />
            Database Connection
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex-1 w-full min-w-0">
              <Select 
                value={selectedConnection || ''} 
                onValueChange={setSelectedConnection}
                disabled={connectionsLoading}
              >
                <SelectTrigger className="bg-white border-gray-300 focus:border-gray-500 focus:ring-gray-200 h-12 overflow-hidden">
                  <SelectValue placeholder={connectionsLoading ? "🔄 Loading connections..." : "🔗 Select a database connection"} />
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-300 shadow-lg">
                  {connections.map((connection, index) => (
                    <SelectItem key={`${connection.connection_name}-${index}`} value={connection.connection_name}>
                      <div className="flex items-center gap-3 py-1">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <Database className="h-4 w-4 text-gray-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-800">{connection.connection_name}</div>
                          <div className="text-xs text-gray-500">
                            {connection.resource_type} • {connection.database || 'Default'}/{connection.schema || 'Public'}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={fetchConnections} 
              variant="outline" 
              size="sm" 
              disabled={connectionsLoading}
              className="border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400"
            >
              <RefreshCw className={`h-4 w-4 ${connectionsLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline ml-2">Refresh</span>
            </Button>
          </div>
          {selectedConnection && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
                      <Badge variant="secondary" className="bg-gray-100 text-gray-800 hover:bg-gray-200">
                        {connections.find(c => c.connection_name === selectedConnection)?.resource_type}
                      </Badge>
                      <span className="text-gray-600">Active Connection</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      <strong className="text-gray-800">{selectedConnection}</strong>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-200">
                  ✓ Connected
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tables List Header */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
            <Database className="h-5 w-5 text-gray-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              {selectedConnection ? (
                <>📊 Tables from <span className="text-gray-700">{selectedConnection}</span></>
              ) : (
                '📋 Available Tables'
              )}
            </h3>
            <p className="text-sm text-gray-600">
              {selectedConnection ? 
                `Browse and select tables for data reconciliation` : 
                'Select a database connection to view tables'
              }
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {loading && tables.length > 0 && (
            <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-300 animate-pulse">
              🔄 Refreshing...
            </Badge>
          )}
          {tables.length > 0 && !loading && (
            <Badge variant="secondary" className="bg-gray-100 text-gray-800 border-gray-300">
              {tables.length} table{tables.length !== 1 ? 's' : ''} found
            </Badge>
          )}
          <Button 
            onClick={selectedConnection ? fetchTablesFromConnection : fetchConnections} 
            variant="outline" 
            size="sm" 
            disabled={loading || !selectedConnection}
            className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline ml-2">{loading ? 'Loading...' : 'Refresh'}</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-400 rounded-lg shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mt-0.5">
              <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-800 mb-1">🔌 Connection Issue</p>
              <p className="text-sm text-red-700 leading-relaxed">{error}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedConnection && (
                  <Button 
                    onClick={fetchTablesFromConnection}
                    variant="outline"
                    size="sm"
                    className="text-xs bg-white hover:bg-red-50 border-red-300 text-red-700 hover:text-red-800"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Retry Connection
                  </Button>
                )}
                <Button 
                  onClick={() => setError(null)}
                  variant="ghost"
                  size="sm"
                  className="text-xs text-red-600 hover:text-red-800 hover:bg-red-100"
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tables.length === 0 ? (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="py-12">
            <div className="text-center">
              {selectedConnection ? (
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-orange-100 rounded-full flex items-center justify-center">
                    <Database className="h-8 w-8 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-800 mb-2">📋 No Tables Found</p>
                    <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                      The connection <strong>{selectedConnection}</strong> doesn't contain any accessible tables, 
                      or you may need different permissions to view them.
                    </p>
                  </div>
                  <Button 
                    onClick={fetchTablesFromConnection}
                    variant="outline"
                    size="sm"
                    className="mt-4 border-orange-300 text-orange-700 hover:bg-orange-50"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh Tables
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                    <Database className="h-8 w-8 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-800 mb-2">🔗 Ready to Connect</p>
                    <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                      Select a database connection from the dropdown above to browse available tables 
                      for data reconciliation.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="relative">
          {/* Loading Overlay for Refresh */}
          {loading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 rounded-lg flex items-center justify-center">
              <div className="flex flex-col items-center space-y-4 p-8">
                <div className="relative">
                  <div className="w-12 h-12 border-4 border-blue-100 rounded-full animate-spin border-t-blue-900"></div>
                  <div className="absolute inset-0 w-12 h-12 border-4 border-transparent rounded-full animate-ping border-t-blue-800"></div>
                </div>
                <div className="text-center">
                  <p className="font-medium text-gray-800">🔄 Refreshing Tables</p>
                  <p className="text-sm text-gray-600">Updating table list from {selectedConnection}</p>
                </div>
              </div>
            </div>
          )}
          
          <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {tables.map((table, index) => {
            const name = table.table_name || table.name || table.tableName;
            const primary = table.primary_key || table.primaryKey || table.primary || '';
            const cols = table.columns || table.cols || [];
            const created = table.created_at || table.created || table.createdAt || null;
            const isConnectionTable = table.source === 'connection_manager';
            
            // Create unique key using table identifier if available, otherwise combination of name and connection
            const uniqueKey = table.table_identifier || 
                             (table.connection_name ? `${table.connection_name}:${name}` : name) || 
                             `table-${index}`;
            
            return (
              <Card key={uniqueKey} className={`hover:shadow-lg transition-all duration-200 border hover:border-gray-400 overflow-hidden ${
                isConnectionTable ? 'bg-white border-gray-200' : 'bg-green-50 border-green-200'
              }`}>
                <CardHeader className="pb-4 p-4 sm:p-6">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isConnectionTable ? 'bg-gray-100' : 'bg-green-100'
                      }`}>
                        <Database className={`h-4 w-4 ${isConnectionTable ? 'text-gray-600' : 'text-green-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-800 break-words" title={name}>{name}</div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {cols.length > 0 ? `${cols.length} columns` : 'Table structure'}
                        </div>
                      </div>
                    </div>
                    <Badge 
                      variant={isConnectionTable ? 'default' : 'secondary'} 
                      className={`text-xs whitespace-nowrap px-2 py-1 flex-shrink-0 ${
                        isConnectionTable 
                          ? 'bg-blue-100 text-blue-800 border-blue-300' 
                          : 'bg-green-100 text-green-800 border-green-300'
                      }`}
                    >
                      {isConnectionTable ? 'Database' : 'Excel'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-4 sm:p-6">
                  {/* Primary Key Section */}
                  {primary && (
                    <div className="flex items-center gap-2 p-2 bg-yellow-50 rounded-md border border-yellow-200">
                      <Key className="h-4 w-4 text-yellow-600 flex-shrink-0" />
                      <span className="text-sm font-medium text-yellow-800">Primary Key:</span>
                      <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-300 truncate max-w-[100px]" title={primary}>
                        {primary}
                      </Badge>
                    </div>
                  )}

                  {/* Connection info for connection manager tables */}
                  {isConnectionTable && (
                    <div className="p-3 bg-blue-50 rounded-md border border-blue-200 space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Cable className="h-4 w-4 text-blue-900 flex-shrink-0" />
                        <span className="font-medium text-blue-800">Connection Details</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-blue-950">
                        <div className="truncate">
                          <span className="font-medium">Database:</span> {table.database || 'Default'}
                        </div>
                        <div className="truncate">
                          <span className="font-medium">Schema:</span> {table.schema || 'Public'}
                        </div>
                      </div>
                    </div>
                  )}



                  {/* Column Preview */}
                  {cols.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-gray-600 uppercase tracking-wide">Column Preview</div>
                      <div className="flex flex-wrap gap-1 max-h-20 overflow-hidden">
                        {(cols || []).slice(0, 6).map((column) => (
                          <Badge 
                            key={column} 
                            variant={column === primary ? 'default' : 'outline'} 
                            className={`text-xs ${
                              column === primary 
                                ? 'bg-yellow-100 text-yellow-800 border-yellow-300' 
                                : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                            }`}
                          >
                            {column === primary && <Key className="h-3 w-3 mr-1" />}
                            {column}
                          </Badge>
                        ))}
                        {cols.length > 6 && (
                          <Badge variant="outline" className="text-xs bg-gray-50 text-gray-700 border-gray-300">
                            +{cols.length - 6} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 pt-2 border-t border-gray-200">
                    <Button
                      onClick={() => handleViewTable(name)}
                      variant="outline"
                      size="sm"
                      disabled={loading && selectedTable === name}
                      className={`w-full h-9 text-xs sm:text-sm flex items-center gap-2 transition-all duration-200 ${
                        isConnectionTable 
                          ? 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400' 
                          : 'border-green-300 text-green-700 hover:bg-green-50 hover:border-green-400'
                      }`}
                    >
                      {loading && selectedTable === name ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                      ) : (
                        <Eye className="h-4 w-4 flex-shrink-0" />
                      )}
                      <span className="font-medium">
                        {loading && selectedTable === name ? 'Loading...' : 'View Data'}
                      </span>
                    </Button>
                    
                    {typeof onSelectTable === 'function' && (
                      <Button
                        onClick={() => onSelectTable(name)}
                        size="sm"
                        className="w-full flex items-center justify-center gap-2 font-medium transition-all duration-200 bg-blue-900 hover:bg-blue-950 text-white h-9 text-xs sm:text-sm"
                      >
                        <span className="whitespace-nowrap">Use for Reconciliation</span>
                        <ArrowRight className="h-4 w-4 flex-shrink-0" />
                      </Button>
                    )}
                  </div>
                  
                  {/* Only show delete for Excel uploaded tables */}
                  {!isConnectionTable && (
                    <div className="pt-2 border-t">
                      <Button
                        onClick={() => setDeleteConfirmModal({ show: true, table: { table_name: name, record_count: table.record_count || 0 } })}
                        variant="outline"
                        size="sm"
                        disabled={deletingTable === name}
                        className="w-full flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 hover:border-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                        {deletingTable === name ? 'Deleting...' : 'Delete Table'}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
        </div>
      )}

      {/* Table Data Dialog */}
      <Dialog open={showTableData} onOpenChange={(open) => {
        setShowTableData(open);
        // If dialog is being closed, clear selection and data
        if (!open) {
          setSelectedTable(null);
          setTableData(null);
          setError(null);
        }
      }}>
        <DialogContent className="max-w-6xl w-[95vw] h-[85vh] flex flex-col [&>button]:hidden">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Table: {selectedTable}
                {getSelectedTableInfo() && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Key className="h-3 w-3" />
                    {getSelectedTableInfo().primary_key || getSelectedTableInfo().primaryKey}
                  </Badge>
                )}
              </DialogTitle>
              
              {/* Toast notification for connection manager tables */}
              {tableData?.note && (
                <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 animate-in fade-in duration-300">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="font-medium text-green-700">Ready for Reconciliation</span>
                  </div>
                </div>
              )}
            </div>
          </DialogHeader>

          {loading && showTableData && !tableData ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900"></div>
                <span className="text-muted-foreground">Loading table data...</span>
              </div>
            </div>
          ) : error && showTableData && !tableData ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <Database className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to Load Table Data</h3>
                <p className="text-sm text-red-600 mb-4 max-w-md">{error}</p>
                <Button 
                  onClick={() => fetchTableData(selectedTable)}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </Button>
              </div>
            </div>
          ) : tableData && (
            <div className="flex-1 flex flex-col space-y-4 min-h-0">
              {/* Table Info Section */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Table Information</h4>
                  <Badge variant={tableData.info?.source === 'connection_manager' ? 'default' : 'secondary'}>
                    {tableData.info?.source === 'connection_manager' ? 'Database Table' : 'Excel Upload'}
                  </Badge>
                </div>
                
                {tableData.info?.source === 'connection_manager' ? (
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><strong>Connection:</strong> {tableData.info.connection_name}</div>
                    <div><strong>Database:</strong> {tableData.info.database}</div>
                    <div><strong>Schema:</strong> {tableData.info.schema}</div>
                    <div><strong>Primary Key:</strong> {tableData.info.primary_key}</div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><strong>Records:</strong> {tableData.total}</div>
                    <div><strong>Primary Key:</strong> {tableData.info.primary_key}</div>
                  </div>
                )}
              </div>

              {/* Data Preview Section */}
              {tableData.note ? (
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="max-w-4xl mx-auto">
                    {/* Table Information Header */}
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Database className="h-6 w-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-800">{tableData.info?.table_name}</h3>
                        <p className="text-sm text-gray-600">
                          {tableData.info?.connection_name} • {tableData.info?.database}/{tableData.info?.schema}
                        </p>
                      </div>
                    </div>

                    {/* Table Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      <div className="p-4 bg-gray-50 rounded-lg border">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium text-gray-700">📊 Columns</span>
                        </div>
                        <p className="text-lg font-semibold text-gray-900">
                          {tableData.info?.columns?.length || 0}
                        </p>
                      </div>
                      
                      <div className="p-4 bg-gray-50 rounded-lg border">
                        <div className="flex items-center gap-2 mb-2">
                          <Key className="h-4 w-4 text-yellow-600" />
                          <span className="text-sm font-medium text-gray-700">Primary Key</span>
                        </div>
                        <p className="text-sm font-medium text-gray-900 bg-yellow-100 px-2 py-1 rounded">
                          {tableData.info?.primary_key || 'Not specified'}
                        </p>
                      </div>
                      
                      <div className="p-4 bg-gray-50 rounded-lg border">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium text-gray-700">🔄 Source</span>
                        </div>
                        <p className="text-sm text-gray-900">Connection Manager</p>
                      </div>
                    </div>

                    {/* Columns List */}
                    {tableData.info?.columns && tableData.info.columns.length > 0 && (
                      <div className="mb-6">
                        <h4 className="text-lg font-medium text-gray-800 mb-3">📋 Column Structure ({tableData.info.columns.length} columns)</h4>
                        <div className="bg-gray-50 rounded-lg border p-4">
                          <div className="max-h-96 overflow-y-auto">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2">
                              {tableData.info.columns.map((column, index) => (
                                <div 
                                  key={column} 
                                  className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                                    column === tableData.info.primary_key 
                                      ? 'bg-yellow-200 text-yellow-800 border border-yellow-300 shadow-sm' 
                                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                  }`}
                                >
                                  <div className="flex items-center gap-1">
                                    {column === tableData.info.primary_key && <Key className="h-3 w-3" />}
                                    <span className="truncate" title={column}>{column}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}


                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Data Preview</h4>
                    <p className="text-sm text-muted-foreground">
                      Showing top {tableData.displayed} records from {tableData.total} total records
                    </p>
                  </div>

                  <div className="flex-1 overflow-auto border rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0 z-30 shadow-sm">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-600 bg-gray-50 border-b border-gray-200">#</th>
                          {(tableData.info?.columns || []).map((column)=> (
                            <th key={column} className={`px-4 py-3 text-left text-xs font-bold uppercase tracking-wider border-b border-gray-200 ${column === tableData.info?.primary_key ? 'text-yellow-700 bg-yellow-100' : 'text-gray-600 bg-gray-50'}`}>
                              <div className="flex items-center gap-1">
                                {column === tableData.info?.primary_key && (<Key className="h-3 w-3" />)}
                                {column}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-background divide-y divide-muted/20">
                        {tableData.data.map((row, idx)=> (
                          <tr key={idx} className="hover:bg-muted/5">
                            <td className="px-4 py-2 text-sm text-muted-foreground font-bold bg-muted/5">{idx + 1}</td>
                            {(tableData.info?.columns || []).map((column)=> (
                              <td key={column} className={`px-4 py-2 text-sm ${column === tableData.info?.primary_key ? 'text-yellow-900 font-medium bg-yellow-50' : 'text-foreground'}`}>
                                {row?.[column] !== null && row?.[column] !== undefined ? String(row[column]) : <span className="text-muted-foreground italic">null</span>}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <Button 
              onClick={()=>setShowTableData(false)}
              className="bg-blue-900 hover:bg-blue-950 text-white px-6 py-2 rounded-md font-medium transition-colors"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      {deleteConfirmModal.show && (
        <Dialog open={deleteConfirmModal.show} onOpenChange={() => setDeleteConfirmModal({ show: false, table: null })}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Delete Table</h3>
                  <p className="text-sm text-gray-500 font-normal">This action cannot be undone</p>
                </div>
              </DialogTitle>
            </DialogHeader>
            
            <div className="py-4">
              <p className="text-sm text-gray-700 mb-3">
                Are you sure you want to permanently delete the table <strong>{deleteConfirmModal.table?.table_name}</strong> from the database?
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">
                  ⚠️ <strong>WARNING:</strong> This will permanently drop the table from the PostgreSQL database and delete all data ({deleteConfirmModal.table?.record_count || 0} records). This action cannot be reversed.
                </p>
              </div>
            </div>
            
            <DialogFooter className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmModal({ show: false, table: null })}
                disabled={deletingTable === deleteConfirmModal.table?.table_name}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeleteTable(deleteConfirmModal.table?.table_name)}
                disabled={deletingTable === deleteConfirmModal.table?.table_name}
                className="bg-red-600 hover:bg-red-700"
              >
                {deletingTable === deleteConfirmModal.table?.table_name ? 'Deleting...' : 'Delete Table'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
