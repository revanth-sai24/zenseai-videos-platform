"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Play, CheckCircle, XCircle, Download, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import { dataCorrectionService } from '@/lib/dataCorrectionService';
import { API_URLs } from '@/lib/apis';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';


export const JobsManager = ({ refreshTrigger = 0 }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [rerunningJobId, setRerunningJobId] = useState(null);


  useEffect(() => { fetchJobs(); }, [refreshTrigger]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      const hasActive = jobs.some(j => j.status === 'pending' || j.status === 'running');
      if (hasActive) fetchJobs();
    }, 3000);
    return () => clearInterval(interval);
  }, [jobs, autoRefresh]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dataCorrectionService.getAllJobs(100);
      const list = data?.jobs || data?.result || data || [];
      setJobs(list);
    } catch (err) { 
      setError(err.message || String(err)); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleDeleteJob = (job) => {
    setJobToDelete(job);
    setDeleteModalOpen(true);
  };

  const confirmDeleteJob = async () => {
    if (!jobToDelete) return;
    
    setDeleting(true);
    try {
      const result = await dataCorrectionService.deleteJob(jobToDelete.job_id);
      if (result.success) {
        setJobs(prev => prev.filter(j => j.job_id !== jobToDelete.job_id));
        setError(null);
        setDeleteModalOpen(false);
        setJobToDelete(null);
      } else {
        throw new Error(result.error || 'Failed to delete job');
      }
    } catch (err) { 
      setError(err.message || String(err)); 
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setJobToDelete(null);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-gray-500" />;
      case 'running': return <Play className="w-4 h-4 text-blue-900" />;
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'secondary',
      running: 'default',
      completed: 'outline',
      failed: 'destructive'
    };
    const variant = variants[status] || 'outline';
    return (<Badge variant={variant} className="capitalize">{status}</Badge>);
  };

  const formatDate = (dateString) => {
    try { return new Date(dateString).toLocaleString(); } catch (e) { return dateString; }
  };

  const handleDownloadResults = async (jobId) => {
    try {
      // attempt to download result file as blob
      const url = API_URLs.dc_get_job_results(jobId);
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to download results');
      const blob = await res.blob();
      const disposition = res.headers.get('content-disposition');
      let filename = `job-${jobId}-results`;
      if (disposition) {
        const match = /filename="?([^\"]+)"?/.exec(disposition);
        if (match) filename = match[1];
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError(err.message || String(err));
    }
  };



  return (
    <div className="w-full max-w-7xl mx-auto space-y-4 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg sm:text-xl font-medium">Processing Jobs</h3>
          <Badge variant="outline" className="text-xs sm:text-sm">{jobs.length} total</Badge>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
          <label className="flex items-center gap-2 text-sm order-2 sm:order-1">
            <input type="checkbox" checked={autoRefresh} onChange={(e)=>setAutoRefresh(e.target.checked)} className="rounded" /> 
            <span className="whitespace-nowrap">Auto-refresh</span>
          </label>
          <Button onClick={fetchJobs} variant="outline" size="sm" disabled={loading} className="order-1 sm:order-2 w-full sm:w-auto">
            <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center gap-2 text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="font-medium">Error</span>
          </div>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      )}

      {jobs.length === 0 ? (
        <Card className="overflow-hidden">
          <CardContent className="flex flex-col items-center justify-center py-12 px-4 sm:px-6">
            <Clock className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2 text-center">No jobs found</h3>
            <p className="text-gray-600 text-center text-sm sm:text-base">Start a record correction process to see jobs appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <Card key={job.job_id} className="overflow-hidden">
              <CardHeader className="pb-3 p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex-shrink-0">
                      {getStatusIcon(job.status)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-sm font-medium truncate" title={`${job.table1_name} → ${job.table2_name}`}>
                        {job.table1_name} → {job.table2_name}
                      </CardTitle>
                      <p className="text-xs text-gray-500 mt-1 truncate">Job ID: {job.job_id}</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
                    {getStatusBadge(job.status)}
                    <div className="flex items-center gap-1">
                      {job.status === 'completed' && job.result_file_path && (
                        <Button onClick={() => handleDownloadResults(job.job_id)} variant="outline" size="sm" className="text-xs">
                          <Download className="w-4 h-4" />
                          <span className="hidden sm:inline ml-1">Download</span>
                        </Button>
                      )}
                      {job.status === 'failed' && (
                        <Button
                          onClick={async () => {
                            try {
                              setRerunningJobId(job.job_id);
                              const result = await dataCorrectionService.retryFailedJob(job.job_id);
                              
                              if (result.success) {
                                setError(null);
                                fetchJobs();
                              } else {
                                setError(result.error || 'Failed to retry job');
                              }
                            } catch (err) {
                              setError(err.message || String(err));
                            } finally {
                              setRerunningJobId(null);
                            }
                          }}
                          variant="outline"
                          size="sm"
                          className="mr-2"
                          disabled={rerunningJobId === job.job_id}
                        >
                          {rerunningJobId === job.job_id ? (
                            <>
                              <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                              Retrying...
                            </>
                          ) : (
                            'Retry'
                          )}
                        </Button>
                      )}
                      {job.status === 'pending' && (
                        <Button
                          onClick={async () => {
                            try {
                              setRerunningJobId(job.job_id);
                              setError(null);
                              
                              const table1Name = job.table1_name;
                              const table2Name = job.table2_name;
                              const selectedColumns = job.selected_columns || [];
                              
                              if (!table1Name || !table2Name) {
                                throw new Error('Job is missing required table names');
                              }
                              
                              // If no selected columns, fetch table info to get all columns
                              let columnsTable1 = selectedColumns;
                              let columnsTable2 = selectedColumns;
                              
                              if (!selectedColumns || selectedColumns.length === 0) {
                                // Get columns from table comparison
                                const compareResult = await dataCorrectionService.compareTablesColumns(table1Name, table2Name);
                                if (compareResult && compareResult.columns) {
                                  columnsTable1 = compareResult.columns.table1 || [];
                                  columnsTable2 = compareResult.columns.table2 || [];
                                } else {
                                  throw new Error('Could not fetch table columns for restart');
                                }
                              }
                              
                              if (!columnsTable1.length || !columnsTable2.length) {
                                throw new Error('No columns available for processing');
                              }
                              
                              // Delete stuck job and recreate
                              await dataCorrectionService.deleteJob(job.job_id);
                              
                              // Create new pending job
                              const pendingJobResponse = await fetch(API_URLs.dc_create_pending_job, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  table1_name: table1Name,
                                  table2_name: table2Name,
                                  selected_columns_table1: columnsTable1,
                                  selected_columns_table2: columnsTable2,
                                  status: 'pending',
                                  message: `Restarting stuck job ${job.job_id}...`
                                }),
                              });
                              
                              if (!pendingJobResponse.ok) {
                                const errorData = await pendingJobResponse.json();
                                throw new Error(errorData.error || 'Failed to restart job');
                              }
                              
                              const pendingJobData = await pendingJobResponse.json();
                              const newJobId = pendingJobData.job_id;
                              
                              // Generate similarity function with proper columns
                              const functionResponse = await fetch(API_URLs.dc_generate_similarity_function, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  table1_name: table1Name,
                                  table2_name: table2Name,
                                  selected_columns_table1: columnsTable1,
                                  selected_columns_table2: columnsTable2,
                                }),
                              });
                              
                              if (!functionResponse.ok) {
                                const errorData = await functionResponse.json();
                                throw new Error(errorData.error || 'Failed to generate similarity function');
                              }
                              
                              const functionData = await functionResponse.json();
                              
                              // Start processing
                              const processResponse = await fetch(API_URLs.dc_start_similarity_processing, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  table1_name: table1Name,
                                  table2_name: table2Name,
                                  selected_columns: columnsTable1,
                                  similarity_function_path: functionData.function_path,
                                  existing_job_id: newJobId
                                }),
                              });
                              
                              if (!processResponse.ok) {
                                const errorData = await processResponse.json();
                                throw new Error(errorData.error || 'Failed to start processing');
                              }
                              
                              fetchJobs();
                              
                            } catch (err) {
                              setError(err.message || String(err));
                            } finally {
                              setRerunningJobId(null);
                            }
                          }}
                          variant="outline"
                          size="sm"
                          className="mr-2"
                          disabled={rerunningJobId === job.job_id}
                          title="Restart stuck pending job"
                        >
                          {rerunningJobId === job.job_id ? (
                            <>
                              <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                              Restarting...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-4 h-4" />
                              <span className="hidden sm:inline ml-1">Restart</span>
                            </>
                          )}
                        </Button>
                      )}
                      <Button onClick={() => handleDeleteJob(job)} variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {(job.status === 'running' || job.status === 'completed') && (
                  <div>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{job.progress}%</span>
                    </div>
                    <Progress value={job.progress} className="h-2" />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Processing {job.total_records} records</span>
                      <span>{Math.round((job.progress / 100) * job.total_records)} completed</span>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Columns:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(job.selected_columns || []).map(c => (
                        <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Timeline:</span>
                    <div className="text-gray-600 mt-1">
                      <div>Started: {formatDate(job.created_at)}</div>
                      <div>Updated: {formatDate(job.updated_at)}</div>
                    </div>
                  </div>
                </div>
                {job.status === 'failed' && job.error_message && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2 text-red-700">
                      <AlertCircle className="w-4 h-4" />
                      <span className="font-medium">Error</span>
                    </div>
                    <p className="text-red-600 text-sm mt-1">{job.error_message}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-4xl w-[98vw] sm:max-w-3xl lg:max-w-4xl mx-2 sm:mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              Delete Processing Job
            </DialogTitle>
            <DialogDescription className="pt-2">
              Are you sure you want to delete this processing job?
            </DialogDescription>
          </DialogHeader>
          
          {jobToDelete && (
            <div className="py-4 space-y-3">
              <div className="p-4 bg-gray-50 rounded-md border">
                <div className="flex items-start gap-3 mb-3">
                  {getStatusIcon(jobToDelete.status)}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="font-medium text-sm break-words leading-relaxed">
                      <div className="text-blue-900 mb-1">{jobToDelete.table1_name}</div>
                      <div className="text-center text-gray-400 my-1">↓</div>
                      <div className="text-green-600">{jobToDelete.table2_name}</div>
                    </div>
                    <div>
                      {getStatusBadge(jobToDelete.status)}
                    </div>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-gray-500 border-t pt-3 mt-3">
                  <div className="break-all">
                    <span className="font-medium">Job ID:</span> {jobToDelete.job_id}
                  </div>
                  <div>
                    <span className="font-medium">Created:</span> {formatDate(jobToDelete.created_at)}
                  </div>
                </div>
              </div>
              
              {/* {jobToDelete.status === 'completed' && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <div className="flex items-center gap-2 text-yellow-700 text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>This will also delete all processing results and similarity data.</span>
                  </div>
                </div>
              )} */}
            </div>
          )}

          <DialogFooter className="gap-3 pt-4 border-t">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto sm:ml-auto">
              <Button 
                variant="outline" 
                onClick={cancelDelete}
                disabled={deleting}
                className="w-full sm:w-auto px-6"
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={confirmDeleteJob}
                disabled={deleting}
                className="bg-red-600 hover:bg-red-700 w-full sm:w-auto px-6"
              >
                {deleting ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin flex-shrink-0" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span>Delete Job</span>
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default JobsManager;
