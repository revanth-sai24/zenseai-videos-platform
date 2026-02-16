"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { API_URLs } from '@/lib/apis';

export default function ExcelUpload({ onUploadComplete } = {}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [tableName, setTableName] = useState('');
  const [primaryKey, setPrimaryKey] = useState('');
  const [preview, setPreview] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.name.toLowerCase().match(/\.(xlsx|xls)$/)) {
      setError('Please select an Excel file (.xlsx or .xls)');
      return;
    }

    setSelectedFile(file);
    setError(null);
    setSuccess(null);

    // Generate default table name from filename
    const defaultTableName = file.name
      .replace(/\.(xlsx|xls)$/i, '')
      .replace(/[^a-zA-Z0-9_]/g, '_')
      .toLowerCase();
    setTableName(defaultTableName);

    // Preview the file automatically
    try {
      setPreviewLoading(true);
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(API_URLs.dc_excel_preview, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const previewData = await response.json();
        setPreview(previewData.preview || previewData);
        setShowPreview(true);
      } else {
        const errorText = await response.text();
        throw new Error(errorText || `Preview failed with status ${response.status}`);
      }
    } catch (err) {
      setError(`Error previewing file: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !tableName.trim() || !primaryKey.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('table_name', tableName.trim());
      formData.append('primary_key', primaryKey.trim());

      const result = await fetch(API_URLs.dc_upload_excel, {
        method: 'POST',
        body: formData,
      });

      if (result.ok) {
        const data = await result.json();
        setSuccess(`Table "${tableName}" created successfully${data.table_info ? ` with ${data.table_info.record_count} records` : ''}`);
        setSelectedFile(null);
        setTableName('');
        setPrimaryKey('');
        setPreview(null);
        setShowPreview(false);
        if (typeof onUploadComplete === 'function') onUploadComplete();
      } else {
        const errorText = await result.text();
        throw new Error(errorText || `Upload failed with status ${result.status}`);
      }
    } catch (err) {
      setError(`Upload failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setTableName('');
    setPrimaryKey('');
    setPreview(null);
    setShowPreview(false);
    setError(null);
    setSuccess(null);
  };

  // Pagination / preview helpers
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const rows = useMemo(() => preview?.sample_data || [], [preview]);
  const totalForPagination = useMemo(() => rows.length, [rows]); // Only paginate through available sample data
  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = Math.min(start + pageSize, rows.length);
    return rows.slice(start, end);
  }, [rows, page, pageSize]);

 



  return (
    <div className="w-full space-y-4 sm:space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="pb-4 px-4 sm:px-6">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Upload className="h-5 w-5 flex-shrink-0" />
            Upload Excel File
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4 px-4 sm:px-6 pb-4 sm:pb-6">
          {/* File Selection */}
          <div>
            <Label htmlFor="file-upload" className="text-sm font-medium">Select Excel File</Label>
            <div className="mt-1">
              <input
                id="file-upload"
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-950 hover:file:bg-blue-100 file:transition-colors"
                disabled={previewLoading}
              />
            </div>
          </div>

          {/* Loading Preview Indicator */}
          {previewLoading && (
            <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <Loader2 className="h-5 w-5 text-blue-900 animate-spin" />
              <div>
                <p className="text-sm font-medium text-blue-900">Loading preview...</p>
                <p className="text-xs text-blue-950">Analyzing your Excel file, this may take a few seconds</p>
              </div>
            </div>
          )}

          {/* Form Fields Grid - Responsive breakpoints */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Table Name */}
            <div>
              <Label htmlFor="table-name" className="text-sm font-medium">Table Name *</Label>
              <Input
                id="table-name"
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
                placeholder="Enter table name"
                className="mt-1"
                disabled={previewLoading}
              />
              <p className="text-xs text-gray-500 mt-1">
                Table name should be unique and contain only letters, numbers, and underscores
              </p>
            </div>

            {/* Primary Key Selection */}
            {previewLoading ? (
              <div>
                <Label htmlFor="primary-key" className="text-sm font-medium">Primary Key Column *</Label>
                <div className="mt-1 flex items-center gap-2 p-3 border border-gray-300 rounded-md bg-gray-50">
                  <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
                  <span className="text-sm text-gray-500">Loading columns...</span>
                </div>
              </div>
            ) : preview && (
              <div>
                <Label htmlFor="primary-key" className="text-sm font-medium">Primary Key Column *</Label>
                <select
                  id="primary-key"
                  value={primaryKey}
                  onChange={(e) => setPrimaryKey(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
                >
                  <option value="">Select primary key column</option>
                  {preview.columns?.map((column) => (
                    <option key={column} value={column}>
                      {column} ({preview.data_types?.[column]})
                    </option>
                  ))}
                </select>
                <div className="mt-1 space-y-1">
                  <p className="text-xs text-gray-500">
                    Primary key must have unique values for each record (no duplicates)
                  </p>
                  <p className="text-xs text-blue-900">
                    💡 Common choices: customer_id, email, account_number, employee_id
                  </p>
                  <p className="text-xs text-orange-600">
                    ⚠️ Avoid using: full_name, city, status (these often have duplicates)
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-700">{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-700">{success}</span>
            </div>
          )}

          {/* Actions - Responsive button layout */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || !tableName.trim() || !primaryKey.trim() || uploading || previewLoading}
              className="flex items-center justify-center gap-2 min-w-0"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span className="hidden xs:inline">Uploading...</span>
                  <span className="xs:hidden">Uploading</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 flex-shrink-0" />
                  <span className="hidden xs:inline">Upload & Create Table</span>
                  <span className="xs:hidden">Upload</span>
                </>
              )}
            </Button>
            
            {selectedFile && preview && !previewLoading && (
              <Button variant="outline" onClick={() => setShowPreview(true)} className="flex items-center justify-center gap-2">
                <FileSpreadsheet className="h-4 w-4 flex-shrink-0" />
                <span className="hidden xs:inline">Preview Data</span>
                <span className="xs:hidden">Preview</span>
              </Button>
            )}
            
            <Button variant="ghost" onClick={resetForm} disabled={previewLoading || uploading} className="flex items-center justify-center gap-2">
              <span>Reset</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-6xl w-[95vw] max-h-[90vh] flex flex-col overflow-hidden">
          <DialogHeader className="flex-shrink-0 pb-4">
            <DialogTitle className="text-lg font-semibold">Excel File Preview</DialogTitle>
          </DialogHeader>

          {preview && (
            <div className="flex flex-col space-y-4 min-h-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                <Badge variant="secondary" className="text-xs">
                  {preview.total_rows} total rows
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {rows.length} sample rows
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {preview.columns?.length || 0} columns
                </Badge>
              </div>

              <div className="flex-1 flex flex-col min-h-0 overflow-hidden">

                <div className="overflow-auto border rounded-lg min-h-0 relative max-h-[55vh]">
                  {previewLoading && (
                    <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center">
                      <div className="flex items-center gap-3">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                        <div className="text-sm text-muted-foreground">Generating preview 14 this may take a few seconds</div>
                      </div>
                    </div>
                  )}
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {preview.columns?.map((column) => (
                          <th
                            key={column}
                            className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            <div>
                              <div className="font-semibold">{column}</div>
                              <div className="text-xs text-gray-400">
                                {preview.data_types?.[column]}
                              </div>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {pageRows.map((row, idx) => (
                        <tr key={(page - 1) * pageSize + idx} className="hover:bg-gray-50">
                          {preview.columns?.map((column) => (
                            <td key={column} className="px-4 py-2 text-sm text-gray-900">
                              {row && row[column] !== null && row[column] !== undefined 
                                ? String(row[column]) 
                                : <span className="text-gray-400 italic">null</span>
                              }
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-center mt-3">
                  <div className="text-sm text-gray-600">
                    {/* {preview?.total_rows && preview.total_rows > rows.length && (
                      <div className="text-orange-600">
                        Preview shows first {rows.length} rows of {preview.total_rows} total rows
                      </div>
                    )} */}
                    {(!preview?.total_rows || preview.total_rows <= rows.length) && (
                      <div className="text-gray-500">
                        Showing all {rows.length} rows
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button 
              onClick={()=>setShowPreview(false)}
              className="bg-blue-900 hover:bg-blue-950 text-white px-6 py-2 rounded-md font-medium transition-colors"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
