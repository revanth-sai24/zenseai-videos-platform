"use client";

import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import {
  FiSettings,
  FiDownload,
  FiEye,
  FiDatabase,
  FiGrid,
} from "react-icons/fi";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Loader2,
  Edit,
  GitBranch,
  Eye,
  ZoomIn,
  ZoomOut,
  Download,
  Key,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import {
  setNumberOfRows,
  setTableMetadata,
  setSampleData,
  setGenerationResults,
  nextStep,
  markStepCompleted,
} from "@/store/slices/syntheticDataStepperSlice";
import axios from "axios";
import { API_URLs } from "@/lib/apis";
import protectedApiClient from "@/lib/protectedApiClient";

const DataConfiguration = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const {
    selectedSourceConnections,
    selectedTargetConnections,
    selectedTables,
    tableTargetMapping,
    numberOfRows,
  } = useSelector((state) => state.syntheticDataStepper);

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [fetchedData, setFetchedData] = useState(null);
  const [configName, setConfigName] = useState("");

  // Modals
  const [showSampleDataModal, setShowSampleDataModal] = useState(false);
  const [showEditTableModal, setShowEditTableModal] = useState(false);
  const [showVisualizeModal, setShowVisualizeModal] = useState(false);
  const [showRelationshipsModal, setShowRelationshipsModal] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [visualizationImage, setVisualizationImage] = useState(null);
  const [loadingVisualization, setLoadingVisualization] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);

  // Editing states
  const [editingFields, setEditingFields] = useState({});
  const [editingDataTypes, setEditingDataTypes] = useState({});

  const getTotalSelectedTables = () => {
    return Object.values(selectedTables).reduce(
      (sum, tables) => sum + tables.length,
      0
    );
  };

  const getConnectionId = (conn) => conn.connection_id || conn.id;
  const getConnectionName = (conn) => conn.connection_name || conn.name;
  const getConnectionType = (conn) => conn.resource_type || conn.type;

  const handleFetchMetadata = async () => {
    try {
      setLoading(true);
      setError(null);

      const connections = selectedSourceConnections.map((conn) => {
        const tables = selectedTables[getConnectionId(conn)] || [];
        return {
          connection_id: getConnectionId(conn),
          connection_name: getConnectionName(conn),
          resource_type: getConnectionType(conn),
          table_names: tables,
          schema:
            conn.database ||
            conn.resource_config?.config?.schema ||
            conn.config?.schema,
        };
      });

      const payload = { connections };
        const response = await protectedApiClient.syntheticDataGenerator.getDataforgeTableMetadata(
          API_URLs.dataforge_fetch_metadata,
          payload
        )
        // const response = await axios.post(API_URLs.dataforge_fetch_metadata, payload);
        console.log('Backend Response:', response.data); // Debug log      // Transform tableMetadata to include field-level data with categories
      const transformedData = { ...response.data };
      const enrichedTableMetadata = {};

      // Helper function to classify SQL types into semantic data types
      const classifyDataType = (sqlType, sampleValues = []) => {
        if (!sqlType) return 'text';
        
        const type = sqlType.toLowerCase();
        
        // Numeric types
        if (type.includes('int') || type.includes('bigint') || type.includes('smallint')) {
          return 'numerical';
        }
        if (type.includes('decimal') || type.includes('numeric') || type.includes('float') || type.includes('double') || type.includes('real')) {
          return 'numerical';
        }
        
        // Date/Time types
        if (type.includes('date') || type.includes('timestamp') || type.includes('time') || type.includes('datetime')) {
          return 'datetime';
        }
        
        // Text types
        if (type.includes('varchar') || type.includes('char') || type.includes('text') || type.includes('string')) {
          // Try to detect if it's categorical based on sample values
          if (sampleValues.length > 0) {
            const uniqueCount = new Set(sampleValues).size;
            // If very few unique values, likely categorical
            if (uniqueCount < Math.max(5, sampleValues.length * 0.2)) {
              return 'categorical';
            }
          }
          return 'text';
        }
        
        // Boolean types
        if (type.includes('bool')) {
          return 'categorical';
        }
        
        return 'text';
      };

      Object.entries(transformedData.tableMetadata || {}).forEach(([tableName, tableData]) => {
        // Convert columns array to field objects with category info
        const columnsArray = Array.isArray(tableData) ? tableData : tableData.columns || [];
        const sampleRows = transformedData.sampleData?.[tableName] || [];
        console.log(`Table ${tableName} columns:`, columnsArray); // Debug log
        console.log(`Table ${tableName} - checking is_primary_key field:`, columnsArray.map(c => ({ name: c.name, is_primary_key: c.is_primary_key }))); // Debug

        enrichedTableMetadata[tableName] = columnsArray.map((col) => {
          const colName = col.field || col.name || '';
          
          // Get sample values for this column
          const sampleValues = sampleRows
            .map(row => row[colName])
            .filter(v => v !== null && v !== undefined);
          
          // Classify data type based on SQL type and sample data
          const classifiedType = classifyDataType(col.type, sampleValues);
          
          // Extract categories from sample data if it's categorical
          let categories = col.categories || [];
          if (!categories.length && classifiedType === 'categorical' && sampleRows.length > 0) {
            const uniqueValues = [...new Set(sampleValues)];
            categories = uniqueValues.slice(0, 20); // Limit to first 20
          }

          const enrichedField = {
            field: colName,
            name: colName,
            data_type: classifiedType,
            type: col.type || 'TEXT',
            lower_limit: col.lower_limit || null,
            upper_limit: col.upper_limit || null,
            categories: categories,
            regex_format: col.regex_format || null,
            Unique: col.is_primary_key || false,
            is_primary_key: col.is_primary_key || false,
          };
          
          if (enrichedField.is_primary_key) {
            console.log(`Found primary key: ${colName} in table ${tableName}`);
          }
          
          return enrichedField;
        });
      });

      transformedData.tableMetadata = enrichedTableMetadata;
      
      setFetchedData(transformedData);
      dispatch(setTableMetadata(transformedData.tableMetadata));
      dispatch(setSampleData(transformedData.sampleData));

      toast({
        title: "Success",
        description: `Successfully fetched ${Object.keys(transformedData.tableMetadata).length} table(s)`,
      });
    } catch (error) {
      console.error("Error fetching metadata:", error);
      setError(
        error.response?.data?.detail ||
          error.message ||
          "Failed to generate metadata"
      );
      toast({
        variant: "destructive",
        title: "Failed to fetch metadata",
        description: error.response?.data?.detail || error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateData = async () => {
    if (!fetchedData || !fetchedData.tableMetadata) {
      setError("Please fetch metadata first");
      return;
    }

    try {
      setGenerating(true);
      setError(null);

      const tableTargetMappingPayload = {};

      Object.entries(tableTargetMapping).forEach(([key, mapping]) => {
        const tableName = key.split("_").slice(1).join("_");
        const targetConnection = selectedTargetConnections.find(
          (c) => getConnectionId(c) === mapping.targetConnectionId
        );

        if (targetConnection) {
          const dbKey = `${getConnectionId(
            targetConnection
          )}_${getConnectionName(targetConnection)}`;

          if (!tableTargetMappingPayload[dbKey]) {
            tableTargetMappingPayload[dbKey] = {
              connection_name: getConnectionName(targetConnection),
              connection_id: getConnectionId(targetConnection),
              resource_type: getConnectionType(targetConnection),
              tables: [],
            };
          }

          tableTargetMappingPayload[dbKey].tables.push(tableName);
        }
      });

      const connections = selectedSourceConnections.map((conn) => {
        const tables = selectedTables[getConnectionId(conn)] || [];
        return {
          connection_id: getConnectionId(conn),
          connection_name: getConnectionName(conn),
          resource_type: getConnectionType(conn),
          table_names: tables,
          schema:
            conn.database ||
            conn.resource_config?.config?.schema ||
            conn.config?.schema,
        };
      });

      // Build metadata object from fetched data
      const metadata = {
        tables: fetchedData.tableMetadata,
        relationships: fetchedData.relationships || [],
      };

      const payload = {
        metadata: metadata,
        tableMetadata: fetchedData.tableMetadata || {},
        no_of_samples: numberOfRows,
        table_target_mapping:
          Object.keys(tableTargetMappingPayload).length > 0
            ? tableTargetMappingPayload
            : null,
        source_connections: connections,
        config_name:
          configName || `Config_${new Date().toISOString().split("T")[0]}`,
      };

      const response = await protectedApiClient.syntheticDataGenerator.dataforgeGenerateData(
        API_URLs.dataforge_generate_data,
        payload
      )

      // const response = await axios.post(
      //   API_URLs.dataforge_generate_data,
      //   payload
      // );

      // console.log('=== RAW RESPONSE ===');
      // console.log('Response status:', response.status);
      // console.log('Response headers:', response.headers);
      // console.log('Response data type:', typeof response.data);
      // console.log('Response data:', response.data);

      const isJsonResponse =
        response.headers["content-type"]?.includes("application/json");

      if (isJsonResponse && response.data) {
        // Handle cases where response.data might be wrapped or stringified
        let responseData = response.data;
        
        // If response.data is a string, parse it as JSON
        if (typeof responseData === 'string') {
          console.log('Response data is a string, parsing JSON...');
          try {
            responseData = JSON.parse(responseData);
          } catch (parseError) {
            console.error('Failed to parse response data as JSON:', parseError);
            console.error('Raw data sample (first 500 chars):', responseData.substring(0, 500));
            // Try to extract valid JSON by replacing NaN with null
            try {
              const fixedData = responseData.replace(/:\s*NaN/g, ':null');
              responseData = JSON.parse(fixedData);
              console.log('Successfully parsed after fixing NaN values');
            } catch (secondError) {
              console.error('Failed to parse even after fixing NaN:', secondError);
              responseData = {};
            }
          }
        }
        
        // If response.data has a 'data' property, unwrap it
        if (responseData.data && typeof responseData.data === 'object' && !Array.isArray(responseData.data)) {
          console.log('Detected wrapped response, unwrapping...');
          responseData = responseData.data;
        }

        console.log('=== FINAL RESPONSE DATA TO DESTRUCTURE ===');
        console.log('ResponseData:', responseData);

        const {
          success,
          message,
          target_databases,
          input_tables_detail,
          generated_tables_detail,
          stored_tables_detail,
          sample_synthetic_data,
        } = responseData;

        // console.log('=== GENERATION RESPONSE DATA AFTER DESTRUCTURE ===');
        // console.log('Success:', success, 'Type:', typeof success);
        // console.log('Message:', message);
        // console.log('Target Databases:', target_databases, 'Type:', typeof target_databases);
        // console.log('Input Tables Detail:', input_tables_detail, 'Length:', input_tables_detail?.length);
        // console.log('Generated Tables Detail:', generated_tables_detail, 'Length:', generated_tables_detail?.length);
        // console.log('Stored Tables Detail:', stored_tables_detail, 'Length:', stored_tables_detail?.length);
        // console.log('Sample Synthetic Data:', sample_synthetic_data, 'Keys:', Object.keys(sample_synthetic_data || {}));

        // Ensure we have valid arrays and values
        const finalTargetDatabases = Array.isArray(target_databases) ? target_databases : [];
        const finalInputTablesDetail = Array.isArray(input_tables_detail) ? input_tables_detail : [];
        const finalGeneratedTablesDetail = Array.isArray(generated_tables_detail) ? generated_tables_detail : [];
        const finalStoredTablesDetail = Array.isArray(stored_tables_detail) ? stored_tables_detail : [];
        const finalSampleData = typeof sample_synthetic_data === 'object' && !Array.isArray(sample_synthetic_data) ? sample_synthetic_data : {};

        const generationResultsData = {
          success: success === true, // Explicit true check
          message: message || 'Generation completed',
          targetDatabases: finalTargetDatabases,
          inputTablesDetail: finalInputTablesDetail,
          generatedTablesDetail: finalGeneratedTablesDetail,
          storedTablesDetail: finalStoredTablesDetail,
          sampleSyntheticData: finalSampleData,
          timestamp: new Date().toISOString(),
        };

        console.log('=== FINAL DISPATCHING PAYLOAD ===');
        console.log('Final Generation Results:', generationResultsData);
        console.log('Stored Tables to display:', generationResultsData.storedTablesDetail);
        
        dispatch(setGenerationResults(generationResultsData));
      } else {
        console.error('Invalid response format:', {
          isJsonResponse,
          hasData: !!response.data,
          dataType: typeof response.data,
        });
      }

      toast({
        title: "Success",
        description: `Generated ${numberOfRows} rows of synthetic data successfully`,
      });

      dispatch(markStepCompleted(3));
      dispatch(markStepCompleted(4));
      dispatch(nextStep());
    } catch (error) {
      console.error("Error generating data:", error);
      setError(
        error.response?.data?.detail ||
          error.message ||
          "Failed to generate data"
      );
      toast({
        variant: "destructive",
        title: "Failed to generate data",
        description: error.response?.data?.detail || error.message,
      });
    } finally {
      setGenerating(false);
    }
  };

  const openVisualizeModal = async () => {
    setShowVisualizeModal(true);
    setZoomLevel(100);
    if (!fetchedData || !fetchedData.tableMetadata) {
      setError("Please fetch metadata first");
      return;
    }

    try {
      setLoadingVisualization(true);
      // Build metadata object from fetched data
      const metadata = {
        tables: fetchedData.tableMetadata,
        relationships: fetchedData.relationships || [],
      };
      const response = await protectedApiClient.syntheticDataGenerator.dataforgeVisualizeRelationship(
        API_URLs.dataforge_visualize_relationships,
        { metadata }
      )
      // const response = await axios.post(
      //   API_URLs.dataforge_visualize_relationships,
      //   { metadata }
      // );
      
      // Handle base64 image data from backend
      if (response.data.success && response.data.image_data) {
        setVisualizationImage(response.data.image_data);
      } else if (response.data.visualization_text) {
        // Fallback to text visualization if image failed
        console.warn("Image visualization failed, using text fallback");
        toast({
          variant: "default",
          title: "Fallback Visualization",
          description: "Image generation failed, showing text format",
        });
      } else {
        throw new Error("No visualization data received");
      }
    } catch (error) {
      console.error("Error fetching visualization:", error);
      toast({
        variant: "destructive",
        title: "Failed to generate visualization",
        description: error.response?.data?.detail || error.response?.data?.message || error.message,
      });
    } finally {
      setLoadingVisualization(false);
    }
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 25, 300));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 25, 50));
  };

  const handleResetZoom = () => {
    setZoomLevel(100);
  };

  const handleDownloadVisualization = () => {
    if (!visualizationImage) return;

    const link = document.createElement("a");
    
    // Handle both base64 data URLs and object URLs
    if (visualizationImage.startsWith('data:image')) {
      // Base64 data URL - convert to blob and download
      const arr = visualizationImage.split(',');
      const bstr = atob(arr[1]);
      const n = bstr.length;
      const u8arr = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        u8arr[i] = bstr.charCodeAt(i);
      }
      const blob = new Blob([u8arr], { type: 'image/png' });
      link.href = URL.createObjectURL(blob);
    } else {
      // Object URL from blob
      link.href = visualizationImage;
    }
    
    link.download = "relationship-diagram.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Success",
      description: "Relationship diagram downloaded successfully",
    });
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <FiSettings className="w-5 h-5 mr-2 text-blue-600" />
            Configuration Summary
          </CardTitle>
          <CardDescription>
            Review your selections before generating synthetic data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-6">
            <div>
              <Label className="text-sm font-semibold text-gray-700 flex items-center mb-2">
                <FiDatabase className="w-4 h-4 mr-2" />
                Source Databases ({selectedSourceConnections.length})
              </Label>
              <div className="flex flex-wrap gap-2">
                {selectedSourceConnections.map((conn) => {
                  const tableCount = selectedTables[conn.connection_id]?.length || 0;
                  return (
                    <Badge
                      key={conn.connection_id}
                      variant="default"
                      className="bg-blue-100 text-blue-700"
                    >
                      {conn.connection_name} {tableCount > 0 && `(${tableCount})`}
                    </Badge>
                  );
                })}
              </div>
            </div>
            <div>
              <Label className="text-sm font-semibold text-gray-700 flex items-center mb-2">
                <FiDatabase className="w-4 h-4 mr-2" />
                Target Databases ({selectedTargetConnections.length})
              </Label>
              <div className="flex flex-wrap gap-2">
                {selectedTargetConnections.length > 0 ? (
                  selectedTargetConnections.map((conn) => (
                    <Badge
                      key={conn.connection_id}
                      variant="default"
                      className="bg-green-100 text-green-700"
                    >
                      {conn.connection_name}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-gray-500">None selected</span>
                )}
              </div>
            </div>
            <div>
              <Label className="text-sm font-semibold text-gray-700 flex items-center mb-2">
                <FiGrid className="w-4 h-4 mr-2" />
                Total Tables Selected
              </Label>
              <Badge variant="secondary" className="text-base">
                {getTotalSelectedTables()} table
                {getTotalSelectedTables() !== 1 ? "s" : ""}
              </Badge>
            </div>
          </div>

          {/* Table Storage Locations */}
          {Object.keys(tableTargetMapping).length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <Label className="text-sm font-semibold text-blue-900 mb-2 block">
                Table Storage Locations
              </Label>
              <div className="text-xs text-blue-800 space-y-1 max-h-32 overflow-y-auto">
                {Object.entries(tableTargetMapping).map(([key, mapping]) => {
                  const tableName = key.split("_").slice(1).join("_");
                  const targetConn = selectedTargetConnections.find(
                    (c) => getConnectionId(c) === mapping.targetConnectionId
                  );
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between"
                    >
                      <span className="font-medium">{tableName}</span>
                      <span className="text-blue-600">
                        → {getConnectionName(targetConn)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Generate Synthetic Data</CardTitle>
          <CardDescription>
            Configure and generate synthetic data for selected tables
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!fetchedData && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center"
            >
              <Button
                onClick={handleFetchMetadata}
                disabled={loading}
                className="bg-blue-900 hover:bg-blue-950 text-white px-4 py-2 h-auto text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Fetching Metadata...
                  </>
                ) : (
                  <>
                    <FiDatabase className="w-4 h-4 mr-2" />
                    Fetch Metadata
                  </>
                )}
              </Button>
              <p className="text-sm text-gray-500 mt-2 text-center">
                Click to analyze table structures and prepare for data
                generation
              </p>
            </motion.div>
          )}

          {fetchedData && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center text-green-700 mb-2">
                  <FiEye className="w-5 h-5 mr-2" />
                  <span className="font-semibold">
                    Metadata Loaded Successfully
                  </span>
                </div>
                <p className="text-sm text-green-600">
                  Ready to generate synthetic data for{" "}
                  {getTotalSelectedTables()} table(s)
                </p>
              </div>

              {fetchedData && fetchedData.tableMetadata && (
                <Card>
                  <CardHeader className="bg-blue-50 border-b">
                    <CardTitle className="text-base">
                      Fetched Tables Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-lg overflow-hidden">
                      <div className="max-h-[400px] overflow-y-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Table Name</TableHead>
                              <TableHead className="text-center">
                                Primary Key
                              </TableHead>
                              <TableHead className="text-center">
                                Number of Columns
                              </TableHead>
                              <TableHead className="text-center">
                                Action
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {Object.entries(fetchedData.tableMetadata).map(
                              ([tableName, tableMetadata]) => {
                                // After transformation, tableMetadata is always an array of field objects
                                const primaryKeys = Array.isArray(tableMetadata)
                                  ? tableMetadata
                                      .filter(f => f.is_primary_key === true)
                                      .map(f => f.field)
                                  : [];
                                const columnCount = Array.isArray(tableMetadata) ? tableMetadata.length : 0;
                                
                                return (
                                  <TableRow key={tableName}>
                                    <TableCell className="font-medium">
                                      {tableName}
                                    </TableCell>
                                    <TableCell className="text-center">
                                      {primaryKeys.length > 0 ? (
                                        primaryKeys.join(", ")
                                      ) : (
                                        <span className="text-muted-foreground">
                                          N/A
                                        </span>
                                      )}
                                    </TableCell>
                                    <TableCell className="text-center">
                                      {columnCount}
                                    </TableCell>
                                    <TableCell className="text-center">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          setEditingTable(tableName);
                                          setShowEditTableModal(true);
                                        }}
                                        className="flex items-center gap-1 mx-auto"
                                      >
                                        <Edit className="h-3 w-3" />
                                        Edit
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                );
                              }
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowSampleDataModal(true)}
                  className="border-blue-300 hover:bg-blue-50 hover:border-blue-400 text-blue-700 font-semibold"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Sample Data
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowRelationshipsModal(true)}
                  className="border-blue-300 hover:bg-blue-50 hover:border-blue-400 text-blue-700 font-semibold"
                >
                  <GitBranch className="w-4 h-4 mr-2" />
                  Relationships
                </Button>
                <Button
                  variant="outline"
                  onClick={openVisualizeModal}
                  className="border-indigo-300 hover:bg-indigo-50 hover:border-indigo-400 text-indigo-700 font-semibold"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Visualize
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label
                    htmlFor="scaleMultiplier"
                    className="text-sm font-semibold text-gray-700 mb-2 block"
                  >
                    Scale Multiplier
                  </Label>
                  <Input
                    id="scaleMultiplier"
                    type="number"
                    min="1"
                    max="100"
                    value={numberOfRows}
                    onChange={(e) =>
                      dispatch(setNumberOfRows(parseInt(e.target.value) || 1))
                    }
                    className="text-lg"
                    placeholder="Enter multiplier (1-100)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Multiply original data by this factor
                  </p>
                </div>

                <div>
                  <Label
                    htmlFor="configName"
                    className="text-sm font-semibold text-gray-700 mb-2 block"
                  >
                    Configuration Name
                  </Label>
                  <Input
                    id="configName"
                    type="text"
                    value={configName}
                    onChange={(e) => setConfigName(e.target.value)}
                    className="text-lg"
                    placeholder="Enter a name to identify this configuration"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    This name will help you identify this configuration for
                    1-click regenerate
                  </p>
                </div>
              </div>

              <div className="flex justify-center">
                <Button
                  onClick={handleGenerateData}
                  disabled={generating}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 h-auto text-sm"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Data...
                    </>
                  ) : (
                    <>
                      <FiDownload className="w-4 h-4 mr-2" />
                      Generate & Save Data
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Sample Data Modal */}
      <Dialog open={showSampleDataModal} onOpenChange={setShowSampleDataModal}>
        <DialogContent className="max-w-[95vw] w-[95vw] h-[90vh] flex flex-col p-0">
          <DialogHeader className="border-b pb-4 px-6 pt-6">
            <DialogTitle className="text-xl">
              Sample Data Preview (First 5 Rows)
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto px-6 py-4">
            {fetchedData?.sampleData &&
            Object.keys(fetchedData.sampleData).length > 0 ? (
              <div className="space-y-6">
                {Object.entries(fetchedData.sampleData).map(
                  ([tableName, rows]) => {
                    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
                    return (
                      <div
                        key={tableName}
                        className="pb-6 border-b last:border-0"
                      >
                        <div className="flex items-center gap-2 mb-4 sticky top-0 bg-background z-10 py-2">
                          <Badge className="text-base py-1 px-3">
                            {tableName}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            ({rows.length} rows × {columns.length} columns)
                          </span>
                        </div>
                        <div className="border rounded-lg overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                              <tr>
                                <th className="px-4 py-3 text-center font-semibold border-r w-16">
                                  #
                                </th>
                                {columns.map((col) => (
                                  <th
                                    key={col}
                                    className="px-4 py-3 text-left font-semibold border-r last:border-r-0 whitespace-nowrap min-w-[150px]"
                                  >
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {rows.slice(0, 5).map((row, idx) => (
                                <tr
                                  key={idx}
                                  className="hover:bg-muted/30 border-t"
                                >
                                  <td className="px-4 py-2 text-center font-medium border-r">
                                    {idx + 1}
                                  </td>
                                  {columns.map((col) => (
                                    <td
                                      key={col}
                                      className="px-4 py-2 border-r last:border-r-0"
                                      title={String(row[col] || "")}
                                    >
                                      {row[col] !== null &&
                                      row[col] !== undefined ? (
                                        <span className="block max-w-[400px] truncate">
                                          {String(row[col])}
                                        </span>
                                      ) : (
                                        <span className="text-muted-foreground italic">
                                          null
                                        </span>
                                      )}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No sample data available</p>
              </div>
            )}
          </div>
          <DialogFooter className="border-t px-6 py-4">
            <Button onClick={() => setShowSampleDataModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Visualize Modal */}
      <Dialog open={showVisualizeModal} onOpenChange={setShowVisualizeModal}>
        <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="border-b px-6 pt-6 pb-4">
            <div className="flex items-center justify-between">
              <DialogTitle>Visualize Relationships</DialogTitle>
              <div className="flex items-center gap-2">
                {visualizationImage && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleZoomOut}
                      disabled={zoomLevel <= 50}
                    >
                      <ZoomOut className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium min-w-[60px] text-center">
                      {zoomLevel}%
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleZoomIn}
                      disabled={zoomLevel >= 300}
                    >
                      <ZoomIn className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetZoom}
                    >
                      Reset
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownloadVisualization}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </>
                )}
              </div>
            </div>
          </DialogHeader>
          <ScrollArea className="flex-1 px-6 py-4">
            {loadingVisualization ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : visualizationImage ? (
              <div className="flex justify-center items-center overflow-auto">
                <img
                  src={visualizationImage}
                  alt="Relationship Diagram"
                  style={{
                    width: `${zoomLevel}%`,
                    transition: "width 0.2s ease-in-out",
                    maxWidth: "none",
                  }}
                />
              </div>
            ) : (
              <p className="text-center text-gray-500">
                No visualization available
              </p>
            )}
          </ScrollArea>
          <DialogFooter className="border-t px-6 py-4">
            <Button onClick={() => setShowVisualizeModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Relationships Modal */}
      <Dialog
        open={showRelationshipsModal}
        onOpenChange={setShowRelationshipsModal}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Edit Table Relationships</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead>Parent Table</TableHead>
                    <TableHead>Parent Primary Key</TableHead>
                    <TableHead>Child Table</TableHead>
                    <TableHead>Child Foreign Key</TableHead>
                    <TableHead className="text-center">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(fetchedData?.relationships || []).length > 0 ? (
                    (fetchedData?.relationships || []).map((rel, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{rel.parent_table}</TableCell>
                        <TableCell>{rel.parent_key}</TableCell>
                        <TableCell>{rel.child_table}</TableCell>
                        <TableCell>{rel.child_key}</TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan="5"
                        className="text-center py-8 text-gray-500"
                      >
                        No relationships defined yet. Click "+ Add Relationship"
                        below to create one.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="flex justify-center mt-4">
              <Button variant="outline" className="border-dashed">
                + Add Relationship
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowRelationshipsModal(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Table Modal */}
      <Dialog
        open={showEditTableModal}
        onOpenChange={setShowEditTableModal}
      >
        <DialogContent className="max-w-7xl h-[90vh] flex flex-col">
          <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 rounded-t-lg -mx-6 -mt-6">
            <DialogTitle className="text-xl">{editingTable}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 px-2">
            <div className="py-4">
              {editingTable && fetchedData?.tableMetadata?.[editingTable] && (
                <div className="border rounded-lg overflow-auto">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead>Field Name</TableHead>
                        <TableHead className="text-center w-[80px]">Primary Key</TableHead>
                        <TableHead className="w-[150px]">Data Type</TableHead>
                        <TableHead className="w-[120px]">Lower Limit</TableHead>
                        <TableHead className="w-[120px]">Upper Limit</TableHead>
                        <TableHead className="w-[250px]">Categories</TableHead>
                        <TableHead className="w-[20%]">Regex Pattern</TableHead>
                        <TableHead className="text-center w-[80px]">Edit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(() => {
                        const tableData = fetchedData.tableMetadata[editingTable];
                        const columnsArray = Array.isArray(tableData) ? tableData : tableData.columns || [];
                        
                        return columnsArray.map((field) => {
                          const fieldName = field.field || field.name || '';
                          const dataType = field.data_type || field.type || '';
                          const isPrimaryKey = field.is_primary_key || field.primary_key || false;
                          const fieldKey = `${editingTable}_${fieldName}`;
                          const isEditing = editingFields[fieldKey] || false;
                          
                          return (
                            <TableRow key={fieldName}>
                              <TableCell className="font-medium">{fieldName}</TableCell>
                              <TableCell className="text-center">
                                {isPrimaryKey ? (
                                  <div 
                                    className="flex items-center justify-center cursor-pointer rounded-full p-2 w-8 h-8 mx-auto transition-colors bg-blue-100 hover:bg-blue-200"
                                    onClick={() => {
                                      const newData = { ...fetchedData };
                                      const tableMetadata = newData.tableMetadata[editingTable];
                                      const columnsToUpdate = Array.isArray(tableMetadata) ? tableMetadata : tableMetadata.columns || [];
                                      
                                      columnsToUpdate.forEach(f => {
                                        f.is_primary_key = false;
                                        f.primary_key = false;
                                      });
                                      
                                      setFetchedData(newData);
                                      toast({
                                        title: "Primary Key Removed",
                                        description: `Removed primary key from ${fieldName}`
                                      });
                                    }}
                                  >
                                    <Key className="w-4 h-4 text-blue-600" />
                                  </div>
                                ) : (
                                  <div 
                                    className="flex items-center justify-center cursor-pointer rounded p-2 w-8 h-8 mx-auto transition-colors hover:bg-gray-100"
                                    onClick={() => {
                                      const newData = { ...fetchedData };
                                      const tableMetadata = newData.tableMetadata[editingTable];
                                      const columnsToUpdate = Array.isArray(tableMetadata) ? tableMetadata : tableMetadata.columns || [];
                                      
                                      columnsToUpdate.forEach(f => {
                                        f.is_primary_key = (f.field || f.name) === fieldName;
                                        f.primary_key = (f.field || f.name) === fieldName;
                                      });
                                      
                                      setFetchedData(newData);
                                      toast({
                                        title: "Primary Key Updated",
                                        description: `Set ${fieldName} as primary key`
                                      });
                                    }}
                                  >
                                    <input
                                      type="radio"
                                      name={`pk_${editingTable}`}
                                      checked={isPrimaryKey}
                                      onChange={() => {}}
                                      className="cursor-pointer w-4 h-4"
                                    />
                                  </div>
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <select
                                    value={editingDataTypes[fieldKey] || dataType}
                                    onChange={(e) => {
                                      setEditingDataTypes(prev => ({
                                        ...prev,
                                        [fieldKey]: e.target.value
                                      }));
                                    }}
                                    className="border rounded px-2 py-1 w-full text-sm"
                                  >
                                    <optgroup label="Basic Types">
                                      <option value="id">ID</option>
                                      <option value="numerical">Numerical</option>
                                      <option value="categorical">Categorical</option>
                                      <option value="datetime">Date/Time</option>
                                      <option value="boolean">Boolean</option>
                                      <option value="text">Text</option>
                                    </optgroup>
                                    <optgroup label="Personal Information">
                                      <option value="first_name">First Name</option>
                                      <option value="last_name">Last Name</option>
                                      <option value="email">Email</option>
                                      <option value="phone_number">Phone Number</option>
                                      <option value="ssn">SSN</option>
                                    </optgroup>
                                    <optgroup label="Address & Location">
                                      <option value="street_address">Street Address</option>
                                      <option value="city">City</option>
                                      <option value="postcode">Postal Code</option>
                                      <option value="country_code">Country Code</option>
                                    </optgroup>
                                  </select>
                                ) : (
                                  <Badge variant="outline">{dataType}</Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                {(dataType === 'numerical' || dataType === 'id') ? (
                                  isEditing && dataType === 'numerical' ? (
                                    <input
                                      id={`lower_${fieldKey}`}
                                      type="number"
                                      defaultValue={field.lower_limit || 0}
                                      className="border rounded px-2 py-1 w-full text-sm"
                                    />
                                  ) : (
                                    <span>{field.lower_limit || "-"}</span>
                                  )
                                ) : (
                                  <span className="text-muted-foreground">-</span>
                                )}
                              </TableCell>
                              <TableCell>
                                {(dataType === 'numerical' || dataType === 'id') ? (
                                  isEditing && dataType === 'numerical' ? (
                                    <input
                                      id={`upper_${fieldKey}`}
                                      type="number"
                                      defaultValue={field.upper_limit || 100}
                                      className="border rounded px-2 py-1 w-full text-sm"
                                    />
                                  ) : (
                                    <span>{field.upper_limit || "-"}</span>
                                  )
                                ) : (
                                  <span className="text-muted-foreground">-</span>
                                )}
                              </TableCell>
                              <TableCell>
                                {field.categories && Array.isArray(field.categories) && field.categories.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {field.categories.slice(0, 5).map((cat, idx) => (
                                      <Badge key={`${cat}-${idx}`} variant="secondary" className="text-xs">
                                        {String(cat).substring(0, 15)}{String(cat).length > 15 ? '...' : ''}
                                      </Badge>
                                    ))}
                                    {field.categories.length > 5 && (
                                      <Badge key="more-badge" variant="outline" className="text-xs">
                                        +{field.categories.length - 5} more
                                      </Badge>
                                    )}
                                  </div>
                                ) : (
                                  "-"
                                )}
                              </TableCell>
                              <TableCell>
                                {isEditing ? (
                                  <input
                                    id={`regex_${fieldKey}`}
                                    type="text"
                                    defaultValue={field.regex_format || ""}
                                    placeholder="e.g., ^[0-9]{3}$"
                                    className="border rounded px-2 py-1 w-full text-sm"
                                  />
                                ) : (
                                  <span className="text-sm text-muted-foreground">{field.regex_format || "-"}</span>
                                )}
                              </TableCell>
                              <TableCell className="text-center">
                                {isEditing ? (
                                  <div className="flex gap-1 justify-center">
                                    <Button
                                      size="sm"
                                      variant="default"
                                      onClick={() => {
                                        const newData = JSON.parse(JSON.stringify(fetchedData)); // Deep copy
                                        const tableMetadata = newData.tableMetadata[editingTable];
                                        
                                        if (Array.isArray(tableMetadata)) {
                                          const fieldIndex = tableMetadata.findIndex(f => (f.field || f.name) === fieldName);
                                          if (fieldIndex >= 0) {
                                            const regexInput = document.getElementById(`regex_${fieldKey}`);
                                            if (regexInput) tableMetadata[fieldIndex].regex_format = regexInput.value || null;
                                            
                                            if (dataType === 'numerical') {
                                              const lowerInput = document.getElementById(`lower_${fieldKey}`);
                                              const upperInput = document.getElementById(`upper_${fieldKey}`);
                                              if (lowerInput) tableMetadata[fieldIndex].lower_limit = Number(lowerInput.value);
                                              if (upperInput) tableMetadata[fieldIndex].upper_limit = Number(upperInput.value);
                                            }
                                          }
                                        } else if (tableMetadata && tableMetadata.columns) {
                                          const colIndex = tableMetadata.columns.findIndex(c => c.name === fieldName);
                                          if (colIndex >= 0) {
                                            const regexInput = document.getElementById(`regex_${fieldKey}`);
                                            if (regexInput) tableMetadata.columns[colIndex].regex_format = regexInput.value || null;
                                            
                                            if (dataType === 'numerical') {
                                              const lowerInput = document.getElementById(`lower_${fieldKey}`);
                                              const upperInput = document.getElementById(`upper_${fieldKey}`);
                                              if (lowerInput) tableMetadata.columns[colIndex].lower_limit = Number(lowerInput.value);
                                              if (upperInput) tableMetadata.columns[colIndex].upper_limit = Number(upperInput.value);
                                            }
                                          }
                                        }
                                        
                                        setFetchedData(newData);
                                        setEditingFields(prev => ({ ...prev, [fieldKey]: false }));
                                        toast({ title: "Saved", description: `Updated ${fieldName}` });
                                      }}
                                      className="text-xs"
                                    >
                                      Save
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setEditingFields(prev => ({ ...prev, [fieldKey]: false }));
                                        setEditingDataTypes(prev => {
                                          const copy = { ...prev };
                                          delete copy[fieldKey];
                                          return copy;
                                        });
                                      }}
                                      className="text-xs"
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setEditingFields(prev => ({ ...prev, [fieldKey]: true }));
                                      setEditingDataTypes(prev => ({ ...prev, [fieldKey]: dataType }));
                                    }}
                                  >
                                    Edit
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        });
                      })()}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button onClick={() => setShowEditTableModal(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DataConfiguration;
