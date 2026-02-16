"use client";
import { useState, useContext, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ToastContext } from "@/components/providers/toast-provider";
import { API_URLs } from "@/lib/apis";
import { EditTable } from "@/components/pages/synthetic-data/EditTable";
import { EditRelation } from "@/components/pages/synthetic-data/EditRelation";
import { VisualizeRelationships } from "@/components/pages/synthetic-data/VisualizeRelationships";
import axios from "axios";
import protectedApiClient from "@/lib/protectedApiClient";

export function MultiTableMain() {
  const [files, setFiles] = useState([]);
  const [multiTableData, setMultiTableData] = useState({
    metadata: {
      tables: {},
      relationships: []
    }
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRelationshipModalOpen, setIsRelationshipModalOpen] = useState(false);
  const [isVisualizationModalOpen, setIsVisualizationModalOpen] = useState(false);
  const [editedTable, setEditedTable] = useState(null);
  const [numberOfRows, setNumberOfRows] = useState(1000);
  const [tableSampleCounts, setTableSampleCounts] = useState({}); // Per-table sample counts
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const { toast } = useContext(ToastContext);

  // Initialize table sample counts when tables are uploaded
  useEffect(() => {
    if (multiTableData?.metadata?.tables) {
      const tables = Object.keys(multiTableData.metadata.tables);
      const newSampleCounts = {};

      tables.forEach(tableName => {
        // Keep existing value if available, otherwise leave empty (undefined)
        if (tableSampleCounts[tableName]) {
          newSampleCounts[tableName] = tableSampleCounts[tableName];
        }
      });

      // Only update if there are changes
      if (JSON.stringify(newSampleCounts) !== JSON.stringify(tableSampleCounts)) {
        setTableSampleCounts(newSampleCounts);
      }
    }
  }, [multiTableData?.metadata?.tables]);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    if (!selectedFiles.every(file => file.name.endsWith('.csv'))) {
      toast({
        variant: "destructive",
        title: "Invalid file type",
        description: "Please upload only CSV files"
      });
      return;
    }
    setFiles(selectedFiles);
  };

  const handleFileUpload = async (event) => {
    event.preventDefault();
    if (!files.length) return;

    try {
      setUploading(true);
      const formData = new FormData();
      files.forEach(file => formData.append("files", file));

      const response = await axios.post(API_URLs.synthetic_data_upload, formData);
      const { metadata, field_info } = response.data;

      setMultiTableData({
        metadata: {
          tables: metadata.tables || {},
          relationships: metadata.relationships || []
        },
        field_info: field_info || {}
      });

      toast({
        title: "Success",
        description: `${files.length} files uploaded successfully`
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.response?.data?.message || "Error uploading files"
      });
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateData = async () => {
    try {
      setGenerating(true);

      if (!multiTableData?.metadata?.tables) {
        throw new Error('No table metadata available. Please upload files first.');
      }

      // Check which tables need primary keys based on relationships
      const tablesNeedingPK = new Set();
      if (multiTableData.metadata.relationships?.length > 0) {
        multiTableData.metadata.relationships.forEach(rel => {
          tablesNeedingPK.add(rel.parent_table);
          tablesNeedingPK.add(rel.child_table);
        });
      }

      // Check for missing primary keys
      const tablesWithoutPK = Object.entries(multiTableData.metadata.tables)
        .filter(([name, table]) => {
          const needsPK = tablesNeedingPK.has(name);
          const hasPK = Boolean(table.primary_key);
          return needsPK && !hasPK;
        })
        .map(([name]) => name);

      if (tablesWithoutPK.length > 0) {
        throw new Error(
          `The following tables are used in relationships but don't have primary keys set: ${tablesWithoutPK.join(', ')}. ` +
          `Please edit each table and set a primary key before generating data.`
        );
      }

      if (multiTableData.metadata.relationships?.length > 0) {
        const invalidRelations = multiTableData.metadata.relationships.filter(rel =>
          !rel.parent_table || !rel.child_table || !rel.parent_column || !rel.child_column
        );
        if (invalidRelations.length > 0) {
          throw new Error('Some relationships are incomplete. Please fix them before generating data.');
        }
      }

      // Prepare payload with correct types and primary keys
      const payload = {
        metadata: {
          tables: Object.fromEntries(
            Object.entries(multiTableData.metadata.tables).map(([name, table]) => {
              // Process columns to ensure correct sdtype settings
              const processedColumns = Object.entries(table.columns).reduce((acc, [colName, colInfo]) => {
                const colType = colInfo.type.toLowerCase();
                let sdtype = colInfo.sdtype;

                // Ensure numeric columns are marked as numerical
                if (colType.includes('integer') || colType.includes('number')) {
                  sdtype = 'numerical';
                }
                // Ensure date columns are marked as datetime
                else if (colType.includes('date')) {
                  sdtype = 'datetime';
                }
                // Ensure ID columns are marked as id
                else if (colType.includes('id')) {
                  sdtype = 'id';
                }

                acc[colName] = {
                  ...colInfo,
                  sdtype
                };
                return acc;
              }, {});

              // Handle primary key - ensure it's an ID column
              let primaryKey = table.primary_key;
              if (primaryKey) {
                processedColumns[primaryKey] = {
                  ...processedColumns[primaryKey],
                  sdtype: 'id',
                  type: 'id'
                };
              }

              return [name, {
                ...table,
                columns: processedColumns,
                primary_key: primaryKey
              }];
            })
          ),
          relationships: (multiTableData.metadata.relationships || []).map(rel => ({
            parent_table: rel.parent_table,
            child_table: rel.child_table,
            parent_key: rel.parent_column,
            child_key: rel.child_column
          }))
        },
        table_sample_counts: tableSampleCounts // Per-table sample counts
      };

        const response = await protectedApiClient.syntheticDataGenerator.dataforgeGenerateData(
              API_URLs.dataforge_generate_data,
              payload,
               { responseType: 'blob' }
            )

      // const response = await axios.post(
      //   API_URLs.dataforge_generate_data,
      //   payload,
      //   { responseType: 'blob' }
      // );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'synthetic_data.zip');
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast({
        title: "Success",
        description: "Synthetic data generated successfully"
      });
    } catch (error) {
      console.error('Generation error:', error);

      let errorMessage = "Failed to generate synthetic data";
      if (error.response?.data) {
        try {
          if (error.response.data instanceof Blob) {
            const text = await error.response.data.text();
            const errorData = JSON.parse(text);
            errorMessage = errorData.error || errorMessage;
          } else {
            errorMessage = error.response.data.error || errorMessage;
          }
        } catch (e) {
          console.error('Error parsing error response:', e);
          errorMessage = error.message || errorMessage;
        }
      }

      toast({
        variant: "destructive",
        title: "Generation failed",
        description: errorMessage
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="container mx-auto space-y-6">
      <div className="rounded-lg border bg-card p-6">
        <form onSubmit={handleFileUpload} className="space-y-4">
          <div className="grid gap-4">
            <div>
              <label className="text-sm font-medium leading-none">
                Upload CSV Files
              </label>
              <Input
                type="file"
                accept=".csv"
                multiple
                onChange={handleFileChange}
                className="mt-2"
              />
            </div>
            <div className="flex justify-center">
              <Button
                type="submit"
                disabled={uploading || !files.length}
                className="w-40 bg-[#1e3a8a] hover:bg-[#1e40af] text-white"
              >
                {uploading ? "Uploading..." : "Upload Files"}
              </Button>
            </div>
          </div>
        </form>

        {multiTableData?.metadata?.tables && Object.keys(multiTableData.metadata.tables).length > 0 && (
          <>
            <div className="mt-6">
              <div className="max-h-[400px] overflow-y-auto border rounded-lg">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10">
                    <TableRow>
                      <TableHead>Table Name</TableHead>
                      <TableHead>Primary Key</TableHead>
                      <TableHead>Columns</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(multiTableData.metadata.tables).map(([name, table]) => (
                      <TableRow key={name}>
                        <TableCell>{name}</TableCell>
                        <TableCell>{table.primary_key || "Not set"}</TableCell>
                        <TableCell>{Object.keys(table.columns).length}</TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditedTable(name);
                              setIsModalOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="flex justify-center gap-4 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsVisualizationModalOpen(true)}
              >
                Visualize Relationships
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsRelationshipModalOpen(true)}
              >
                Edit Relationships
              </Button>
            </div>

            {/* Per-table sample count inputs */}
            <div className="mt-6">
              <h3 className="text-sm font-medium mb-4">Configure Number of Samples per Table</h3>
              <div className="grid grid-cols-2 gap-4 max-h-[300px] overflow-y-auto">
                {Object.keys(multiTableData.metadata.tables).map((tableName) => (
                  <div key={tableName} className="flex items-center gap-2 p-3 border rounded-lg">
                    <label className="text-sm font-medium flex-1">{tableName}:</label>
                    <Input
                      type="number"
                      min="1"
                      value={tableSampleCounts[tableName] || ''}
                      placeholder="Enter count"
                      onChange={(e) => {
                        const value = e.target.value === '' ? undefined : parseInt(e.target.value);
                        setTableSampleCounts(prev => {
                          const updated = { ...prev };
                          if (value === undefined) {
                            delete updated[tableName];
                          } else {
                            updated[tableName] = value;
                          }
                          return updated;
                        });
                      }}
                      className="w-32"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center mt-6">
              <Button
                onClick={handleGenerateData}
                disabled={
                  generating ||
                  Object.keys(multiTableData.metadata.tables).length !== Object.keys(tableSampleCounts).length ||
                  Object.values(tableSampleCounts).some(count => !count || count < 1)
                }
                className="bg-[#1e3a8a] hover:bg-[#1e40af] text-white"
              >
                {generating ? "Generating..." : "Generate Data"}
              </Button>
            </div>
          </>
        )}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Table: {editedTable}</DialogTitle>
          </DialogHeader>
          {editedTable && (
            <EditTable
              tableName={editedTable}
              multiTableData={multiTableData}
              setMultiTableData={setMultiTableData}
              onClose={() => setIsModalOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={isRelationshipModalOpen}
        onOpenChange={(open) => {
          setIsRelationshipModalOpen(open);
          if (!open) {
            setMultiTableData(prev => ({
              ...prev,
              metadata: {
                ...prev.metadata,
                relationships: prev.metadata.relationships || []
              }
            }));
          }
        }}
      >
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Edit Relationships</DialogTitle>
          </DialogHeader>
          <EditRelation
            multiTableData={multiTableData}
            setMultiTableData={setMultiTableData}
            onClose={() => setIsRelationshipModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isVisualizationModalOpen} onOpenChange={setIsVisualizationModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Visualize Relationships</DialogTitle>
          </DialogHeader>
          {multiTableData?.metadata?.tables && (
            <VisualizeRelationships multiTableData={multiTableData} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}