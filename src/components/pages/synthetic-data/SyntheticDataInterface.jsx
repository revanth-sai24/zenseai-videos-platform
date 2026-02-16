"use client";
import { useState } from "react";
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
import { API_URLs } from "@/lib/apis";
import { EditTable } from "./EditTable";
import { EditRelation } from "./EditRelation";
import { VisualizeRelationships } from "./VisualizeRelationships";
import { useDispatch } from "react-redux";
import { addAlert } from "@/store/slices/dataExportSlice";
import { Upload, FileText, Edit, Link, Eye, Download } from "lucide-react";
import axios from "axios";

export function SyntheticDataInterface({
  uploadedFiles,
  setUploadedFiles,
  onDataGenerated,
}) {
  const dispatch = useDispatch();
  const [multiTableData, setMultiTableData] = useState({
    metadata: {
      tables: {},
      relationships: [],
    },
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRelationshipModalOpen, setIsRelationshipModalOpen] = useState(false);
  const [isVisualizationModalOpen, setIsVisualizationModalOpen] =
    useState(false);
  const [editedTable, setEditedTable] = useState(null);
  const [numberOfRows, setNumberOfRows] = useState(1000);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    if (!selectedFiles.every((file) => file.name.endsWith(".csv"))) {
      dispatch(
        addAlert({
          type: "error",
          message: "Please upload only CSV files",
        })
      );
      return;
    }
    setUploadedFiles(selectedFiles);
  };

  const handleFileUpload = async (event) => {
    event.preventDefault();
    if (!uploadedFiles.length) return;

    try {
      setUploading(true);
      const formData = new FormData();
      uploadedFiles.forEach((file) => formData.append("files", file));

      const response = await axios.post(
        API_URLs.synthetic_data_upload,
        formData
      );
      const { metadata, field_info } = response.data;

      setMultiTableData({
        metadata: {
          tables: metadata.tables || {},
          relationships: metadata.relationships || [],
        },
        field_info: field_info || {},
      });

      dispatch(
        addAlert({
          type: "success",
          message: `${uploadedFiles.length} files uploaded and analyzed successfully`,
        })
      );
    } catch (error) {
      dispatch(
        addAlert({
          type: "error",
          message: error.response?.data?.message || "Error uploading files",
        })
      );
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateData = async () => {
    try {
      setGenerating(true);

      if (!multiTableData?.metadata?.tables) {
        throw new Error(
          "No table metadata available. Please upload files first."
        );
      }

      // Check which tables need primary keys based on relationships
      const tablesWithRelationships = new Set();
      multiTableData.metadata.relationships.forEach((rel) => {
        tablesWithRelationships.add(rel.parent_table);
        tablesWithRelationships.add(rel.child_table);
      });

      // Validate primary keys for tables with relationships
      for (const tableName of tablesWithRelationships) {
        const table = multiTableData.metadata.tables[tableName];
        if (!table.primary_key) {
          throw new Error(
            `Table "${tableName}" needs a primary key because it has relationships. Please edit the table to set a primary key.`
          );
        }
      }

    //   const response = await axios.post(
    //     API_URLs.dataforge_generate_data,
    //     {
    //       metadata: multiTableData.metadata,
    //       no_of_samples: numberOfRows,
    //     },
    //     {
    //       responseType: "blob",
    //     }
    //   );

      const response =
        await protectedApiClient.syntheticDataGenerator.dataforgeGenerateData(
          API_URLs.dataforge_generate_data,
          {
            metadata: multiTableData.metadata,
            no_of_samples: numberOfRows,
          },
          { responseType: "blob" }
        );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "synthetic_data.zip");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      dispatch(
        addAlert({
          type: "success",
          message: `Synthetic data generated successfully with ${numberOfRows} rows per table`,
        })
      );

      if (onDataGenerated) {
        onDataGenerated(multiTableData, numberOfRows);
      }
    } catch (error) {
      dispatch(
        addAlert({
          type: "error",
          message: error.message || "Error generating synthetic data",
        })
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleEditTable = (tableName) => {
    setEditedTable(tableName);
    setIsModalOpen(true);
  };

  const handleEditRelationships = () => {
    setIsRelationshipModalOpen(true);
  };

  const handleVisualize = () => {
    setIsVisualizationModalOpen(true);
  };

  const hasMetadata =
    multiTableData?.metadata?.tables &&
    Object.keys(multiTableData.metadata.tables).length > 0;

  return (
    <div className="space-y-6">
      {/* File Upload Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Upload className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold">Upload CSV Files</h3>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
          <form onSubmit={handleFileUpload} className="space-y-4">
            <div className="flex flex-col items-center gap-4">
              <Input
                type="file"
                accept=".csv"
                multiple
                onChange={handleFileChange}
                className="w-full"
                disabled={uploading}
              />

              {uploadedFiles.length > 0 && (
                <div className="w-full space-y-2">
                  <h4 className="font-medium text-gray-700">Selected Files:</h4>
                  <div className="grid gap-2 max-h-32 overflow-y-auto">
                    {uploadedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded border"
                      >
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium">{file.name}</span>
                        <span className="text-xs text-gray-500 ml-auto">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={!uploadedFiles.length || uploading}
              className="w-full bg-blue-900 hover:bg-blue-950"
            >
              {uploading ? "Analyzing Files..." : "Upload & Analyze Files"}
            </Button>
          </form>
        </div>
      </div>

      {/* Metadata Management Section */}
      {hasMetadata && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Edit className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold">
              Configure Tables & Relationships
            </h3>
          </div>

          <div className="bg-white border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Table Name</TableHead>
                  <TableHead>Columns</TableHead>
                  <TableHead>Primary Key</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(multiTableData.metadata.tables).map(
                  ([tableName, table]) => (
                    <TableRow key={tableName}>
                      <TableCell className="font-medium">{tableName}</TableCell>
                      <TableCell>
                        {Object.keys(table.columns || {}).length} columns
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            table.primary_key
                              ? "bg-blue-100 text-[#1e40af]"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {table.primary_key || "Not set"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditTable(tableName)}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={handleEditRelationships}
              className="flex items-center gap-2"
            >
              <Link className="w-4 h-4" />
              Manage Relationships
            </Button>

            <Button
              variant="outline"
              onClick={handleVisualize}
              className="flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Visualize Relationships
            </Button>
          </div>
        </div>
      )}

      {/* Data Generation Section */}
      {hasMetadata && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-[#1e3a8a]" />
            <h3 className="text-lg font-semibold">Generate Synthetic Data</h3>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of rows per table:
                </label>
                <Input
                  type="number"
                  value={numberOfRows}
                  onChange={(e) =>
                    setNumberOfRows(parseInt(e.target.value) || 1000)
                  }
                  min="1"
                  max="100000"
                  className="w-32"
                />
              </div>

              <Button
                onClick={handleGenerateData}
                disabled={generating}
                className="bg-[#1e3a8a] hover:bg-[#1e40af] ml-auto"
              >
                {generating ? "Generating..." : "Generate Synthetic Data"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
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
        onOpenChange={setIsRelationshipModalOpen}
      >
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Table Relationships</DialogTitle>
          </DialogHeader>
          <EditRelation
            multiTableData={multiTableData}
            setMultiTableData={setMultiTableData}
            onClose={() => setIsRelationshipModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={isVisualizationModalOpen}
        onOpenChange={setIsVisualizationModalOpen}
      >
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Relationship Visualization</DialogTitle>
          </DialogHeader>
          <VisualizeRelationships multiTableData={multiTableData} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
