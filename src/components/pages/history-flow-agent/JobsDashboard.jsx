"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import "@/styles/styles.css";

import { FiRefreshCw } from "react-icons/fi";
import { HiOutlineEye, HiOutlineTrash, HiOutlineExclamationCircle, HiOutlineCheckCircle, HiOutlineDocumentText } from "react-icons/hi2";
import { IoMdHourglass } from "react-icons/io";
import { LiaFileSolid } from "react-icons/lia";
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import toast, { Toaster } from 'react-hot-toast';
import * as XLSX from 'xlsx';

import { API_URLs } from '@/lib/apis';

ModuleRegistry.registerModules([AllCommunityModule]);

// --- STATUS RENDERER ---
const StatusRenderer = (params) => {
    const status = params.value || '';
    const statusLower = status.toLowerCase();

    let badgeClass = 'bg-gray-200 text-gray-800';
    let badgeText = status;
    let isPending = false;

    if (['successful', 'success', 'completed'].includes(statusLower)) {
        badgeClass = 'status-badge-success';
        badgeText = 'Successful';
    } else if (statusLower === 'selected') {
        badgeClass = 'status-badge-selected';
        badgeText = 'Selected';
    } else if (['pending', 'processing', 'in progress', 'running'].includes(statusLower)) {
        badgeClass = 'status-badge-pending';
        badgeText = 'Pending';
        isPending = true;
    } else if (['failed', 'error', 'failure'].includes(statusLower)) {
        badgeClass = 'status-badge-failed';
        badgeText = 'Failed';
    }

    return (
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${badgeClass} ${isPending ? 'animate-pulse' : ''}`}>
            {badgeText}
        </span>
    );
};

// --- ACTIONS RENDERER ---
const ActionsRenderer = (params) => {
    const { data, context } = params;
    const userRole = localStorage.getItem("user_role") || "Admin";

    const handleDelete = () => {
        if (userRole === "Reader") return;
        context.showDeleteModal(data.job_id);
    };

    const handleView = () => {
        context.onView(data);
    };

    return (
        <div className="flex items-center space-x-1">
            <button onClick={handleView} className="processed-files-action-btn" title="View Job Details">
                <HiOutlineEye className="h-4 w-4 text-blue-900" />
            </button>
            <button onClick={handleDelete} disabled={userRole === "Reader"} className="processed-files-action-btn" title="Delete Job">
                <HiOutlineTrash className={`h-4 w-4 ${userRole === "Reader" ? "text-gray-400" : "text-red-600"}`} />
            </button>
        </div>
    );
};

// --- MAIN COMPONENT ---
export default function JobsDashboard() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [error, setError] = useState(null);

    // Filters & Pagination
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [deleteModal, setDeleteModal] = useState({ open: false, jobId: null });

    const fetchJobs = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(API_URLs.hfa_list_jobs);
            if (!res.ok) throw new Error('Failed to fetch jobs');
            const payload = await res.json();
            setJobs(payload.jobs || []);
        } catch (e) {
            setError(e.message || String(e));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
        const t = setInterval(fetchJobs, 8000);
        return () => clearInterval(t);
    }, []);

    const handleView = (job) => {
        setSelectedJob(job);
        setShowModal(true);
    };

    const showDeleteModal = (jobId) => setDeleteModal({ open: true, jobId });
    const closeDeleteModal = () => setDeleteModal({ open: false, jobId: null });
    
    const confirmDelete = () => {
        if (deleteModal.jobId) handleDelete(deleteModal.jobId);
        closeDeleteModal();
    };

    const handleDelete = async (jobId) => {
        try {
            const res = await fetch(API_URLs.hfa_delete_job(jobId), { method: 'DELETE' });
            if (!res.ok) throw new Error('Delete failed');
            await fetchJobs();
            toast.success('Job deleted successfully');
        } catch (e) {
            toast.error('Failed to delete: ' + e.message);
        }
    };

    const handleRefresh = () => fetchJobs();

    // Stats
    const totalJobs = jobs.length;
    const successfulJobs = jobs.filter(job => ['completed', 'successful'].includes(job.status?.toLowerCase())).length;
    const pendingJobs = jobs.filter(job => ['pending', 'running', 'processing'].includes(job.status?.toLowerCase())).length;
    const failedJobs = jobs.filter(job => ['failed', 'error'].includes(job.status?.toLowerCase())).length;

    // Filter Logic
    const filteredData = useMemo(() => {
        if (!jobs || !Array.isArray(jobs)) return [];
        return jobs.filter((item) => {
            const matchesSearch = !searchTerm ||
                item.job_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.job_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.source_table_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.target_table_name?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = !statusFilter || statusFilter === "all" || item.status?.toLowerCase() === statusFilter.toLowerCase();
            return matchesSearch && matchesStatus;
        });
    }, [jobs, searchTerm, statusFilter]);

    // Grid Cols
    const columnDefs = useMemo(() => [
        { field: "job_id", headerName: "Job ID", flex: 1.5, minWidth: 200, cellStyle: { fontSize: '14px' } },
        { field: "job_type", headerName: "Job Type", flex: 1, minWidth: 150, cellStyle: { fontSize: '14px' } },
        { field: "source_table_name", headerName: "Source Table", flex: 1.2, minWidth: 180, cellStyle: { fontSize: '14px' } },
        { field: "target_table_name", headerName: "Target Table", flex: 1.2, minWidth: 180, cellStyle: { fontSize: '14px' } },
        { 
            field: "created_at", headerName: "Date", flex: 1, minWidth: 160, cellStyle: { fontSize: '14px' },
            valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : '' 
        },
        { field: "status", headerName: "Status", flex: 0.9, minWidth: 130, cellRenderer: StatusRenderer, cellStyle: { fontSize: '14px' } },
        { field: "progress", headerName: "Progress", flex: 0.8, minWidth: 100, valueFormatter: (params) => `${params.value ?? 0}%` },
        { field: "actions", headerName: "Actions", flex: 0.8, minWidth: 120, cellRenderer: ActionsRenderer }
    ], []);

    const gridOptions = {
        pagination: true,
        paginationPageSize: paginationModel.pageSize,
        paginationPageSizeSelector: [5, 10, 20, 50],
        rowHeight: 50,
        headerHeight: 45,
    };

    if (error) return <div className="p-6"><Alert variant="destructive"><AlertDescription>Failed to load jobs.</AlertDescription></Alert><Button onClick={fetchJobs} className="mt-4">Retry</Button></div>;

    return (
        <div>
            <Toaster position="top-right" />
            <div className="flex items-center justify-between">
                <div><h1 className="text-2xl font-bold">History Flow Agent Jobs</h1></div>
                <Button onClick={handleRefresh} variant="outline" size="sm" className="refresh-btn"><FiRefreshCw className="mr-2"/>Refresh</Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 mt-4">
                <Card><CardContent className="p-4 flex items-center gap-2"><HiOutlineDocumentText className="h-6 w-6 text-blue-900"/><div><p className="text-sm text-gray-600">Total Jobs</p><p className="text-2xl font-bold">{totalJobs}</p></div></CardContent></Card>
                <Card><CardContent className="p-4 flex items-center gap-2"><HiOutlineCheckCircle className="h-6 w-6 text-green-600"/><div><p className="text-sm text-gray-600">Successful</p><p className="text-2xl font-bold">{successfulJobs}</p></div></CardContent></Card>
                <Card><CardContent className="p-4 flex items-center gap-2"><IoMdHourglass className="h-6 w-6 text-yellow-600"/><div><p className="text-sm text-gray-600">Pending</p><p className="text-2xl font-bold">{pendingJobs}</p></div></CardContent></Card>
                <Card><CardContent className="p-4 flex items-center gap-2"><HiOutlineExclamationCircle className="h-6 w-6 text-red-600"/><div><p className="text-sm text-gray-600">Failed</p><p className="text-2xl font-bold">{failedJobs}</p></div></CardContent></Card>
            </div>

            {/* Filters */}
            <div className="flex gap-6 mb-2">
                <div className="flex-1 space-y-2"><Label>Search Jobs</Label><Input placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
                <div className="flex-1 space-y-2"><Label>Status</Label><Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger><SelectValue placeholder="All" /></SelectTrigger><SelectContent><SelectItem value="all">All</SelectItem><SelectItem value="completed">Successful</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="failed">Failed</SelectItem></SelectContent></Select></div>
            </div>

            {/* Grid */}
            <Card>
                <CardContent className="p-0">
                    <div className="ag-theme-alpine" style={{ height: 500, width: '100%' }}>
                        <AgGridReact 
                            rowData={filteredData} 
                            columnDefs={columnDefs} 
                            gridOptions={gridOptions} 
                            context={{ onView: handleView, showDeleteModal }}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* VIEW MODAL */}
            {showModal && selectedJob && (
                <Dialog open={showModal} onOpenChange={() => { setShowModal(false); setSelectedJob(null); }}>
                    <DialogContent className="max-w-6xl max-h-[90vh] overflow-auto">
                        <div className="space-y-6">
                            {/* 1. Job Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b pb-4">
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Job ID</h4>
                                    <div className="mt-1 font-mono text-sm bg-gray-50 p-2 rounded border">{selectedJob.job_id}</div>
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Job Type</h4>
                                    <div className="mt-1 text-sm font-medium">{selectedJob.job_type || '-'}</div>
                                </div>
                            </div>

                            {/* 2. Connection and Table Info - DISPLAYED AS REQUESTED */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg border">
                                {/* Source Side */}
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="h-6 w-1 bg-blue-900 rounded-full"></div>
                                        <h4 className="text-sm font-bold text-gray-800">SOURCE</h4>
                                    </div>
                                    <div className="space-y-3 pl-3">
                                        <div>
                                            <span className="text-xs text-gray-500 block">Connection Name</span>
                                            <span className="text-sm font-medium text-blue-950">{selectedJob.table1_name || 'N/A'}</span>
                                        </div>
                                        <div>
                                            <span className="text-xs text-gray-500 block">Table Name</span>
                                            <span className="text-sm font-medium text-gray-900">{selectedJob.source_table_name}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Target Side */}
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="h-6 w-1 bg-green-500 rounded-full"></div>
                                        <h4 className="text-sm font-bold text-gray-800">TARGET</h4>
                                    </div>
                                    <div className="space-y-3 pl-3">
                                        <div>
                                            <span className="text-xs text-gray-500 block">Connection Name</span>
                                            <span className="text-sm font-medium text-green-700">{selectedJob.table2_name || 'N/A'}</span>
                                        </div>
                                        <div>
                                            <span className="text-xs text-gray-500 block">Table Name</span>
                                            <span className="text-sm font-medium text-gray-900">{selectedJob.target_table_name}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Status Section */}
                            <div>
                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Current Status</h4>
                                <StatusRenderer value={selectedJob.status} />
                            </div>

                            {/* 3. Validation Summary Component */}
                            <ValidationPanel jobData={selectedJob} />
                        </div>
                    </DialogContent>
                </Dialog>
            )}

            {/* Delete Modal */}
            {deleteModal.open && (
                <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-black/20">
                    <div className="bg-white rounded-lg shadow-xl p-6 w-[400px] flex flex-col items-center">
                        <p className="text-lg font-medium text-gray-800 mb-6 text-center">Are you sure you want to delete this job?</p>
                        <div className="flex gap-4 w-full justify-center">
                            <Button onClick={confirmDelete} className="bg-blue-900 hover:bg-blue-950 w-24">OK</Button>
                            <Button onClick={closeDeleteModal} variant="outline" className="w-24">Cancel</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// --- VALIDATION PANEL COMPONENT ---
function ValidationPanel({ jobData }) {
    const sourceCount = jobData.source_row_count || 0;
    const targetCount = jobData.target_row_count || 0;
    const matchPercentage = targetCount > 0 ? ((sourceCount / targetCount) * 100).toFixed(2) : 0;

    const [selectedLimit, setSelectedLimit] = useState(5);
    const [customLimit, setCustomLimit] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sourceTableData, setSourceTableData] = useState(null);
    const [targetTableData, setTargetTableData] = useState(null);
    const [showMore, setShowMore] = useState(false);

    const fetchTableData = async (limitOverride = null) => {
        let limit = limitOverride !== null ? limitOverride : selectedLimit;
        if (limit === 'custom') limit = parseInt(customLimit);
        if (!limit || limit < 1) {
            if (limitOverride !== 'init') toast.error('Invalid limit');
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch(API_URLs.hfa_fetch_tables(jobData.job_id, limit));
            if (!res.ok) throw new Error('Failed to fetch data');
            const data = await res.json();
            setSourceTableData(data.source);
            setTargetTableData(data.target);
            if (limitOverride !== 5 && limitOverride !== 'init') toast.success(`Loaded ${limit} rows`);
        } catch (e) {
            toast.error(e.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { if (showMore) fetchTableData(5); }, [showMore]);

    const handleLimitChange = (value) => {
        if (value === 'custom') setSelectedLimit('custom');
        else {
            const newLimit = parseInt(value);
            setSelectedLimit(newLimit);
            setCustomLimit('');
            fetchTableData(newLimit);
        }
    };

    const handleExport = () => {
        if (!sourceTableData || !targetTableData) return toast.error('No data');
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sourceTableData.data, { header: sourceTableData.columns }), 'Source');
        XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(targetTableData.data, { header: targetTableData.columns }), 'Target');
        XLSX.writeFile(workbook, `job_${jobData.job_id}_data.xlsx`);
        toast.success('Exported successfully');
    };

    return (
        <div className="p-4 bg-gray-50 rounded border">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Validation Summary</h4>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <div className="text-xs text-gray-500 uppercase font-semibold">Source Rows</div>
                    <div className="text-xl font-bold text-gray-900">{sourceCount}</div>
                </div>
                <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <div className="text-xs text-gray-500 uppercase font-semibold">Target Rows</div>
                    <div className="text-xl font-bold text-gray-900">{targetCount}</div>
                </div>
                <div className="bg-white p-4 rounded-lg border shadow-sm">
                    <div className="text-xs text-gray-500 uppercase font-semibold">Match Percentage</div>
                    <div className="text-xl font-bold text-blue-900">{matchPercentage}%</div>
                </div>
            </div>

            <div className="mt-4">
                <Button onClick={() => setShowMore(!showMore)} variant="outline" className="w-full md:w-auto">
                    {showMore ? 'Hide Table Data' : 'View Sample Data'}
                </Button>
            </div>

            {showMore && (
                <div className="mt-6 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="flex flex-wrap gap-4 items-end bg-white p-4 rounded-lg border">
                        <div className="w-48">
                            <Label className="text-xs mb-1.5 block font-semibold text-gray-600">Rows to Preview</Label>
                            <Select value={selectedLimit.toString()} onValueChange={handleLimitChange}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="5">5 Rows</SelectItem>
                                    <SelectItem value="20">20 Rows</SelectItem>
                                    <SelectItem value="50">50 Rows</SelectItem>
                                    <SelectItem value="100">100 Rows</SelectItem>
                                    <SelectItem value="custom">Custom...</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {selectedLimit === 'custom' && (
                            <div className="flex gap-2 items-end">
                                <div>
                                    <Label className="text-xs mb-1.5 block font-semibold text-gray-600">Number</Label>
                                    <Input type="number" min="1" className="w-24" value={customLimit} onChange={(e) => setCustomLimit(e.target.value)} />
                                </div>
                                <Button onClick={() => fetchTableData()} disabled={isLoading} size="sm">{isLoading ? 'Loading...' : 'Fetch'}</Button>
                            </div>
                        )}
                        {isLoading && selectedLimit !== 'custom' && <div className="text-sm text-gray-500 flex items-center pb-2"><FiRefreshCw className="animate-spin mr-2"/>Loading...</div>}
                    </div>

                    {(sourceTableData || targetTableData) && (
                        <div className="space-y-6">
                            {sourceTableData && (
                                <div className="border rounded-lg bg-white overflow-hidden shadow-sm">
                                    <div className="bg-blue-50 px-4 py-3 border-b border-blue-100 flex justify-between items-center">
                                        <h5 className="text-sm font-bold text-blue-800 flex items-center"><span className="bg-blue-200 text-blue-800 text-[10px] px-2 py-0.5 rounded mr-2 uppercase tracking-wide">Source</span> {sourceTableData.table_name}</h5>
                                    </div>
                                    <div className="ag-theme-alpine" style={{ height: 300, width: '100%' }}>
                                        <AgGridReact rowData={sourceTableData.data} columnDefs={sourceTableData.columns.map(c => ({ field: c, headerName: c, flex: 1, minWidth: 120, tooltipField: c }))} defaultColDef={{ resizable: true, sortable: true }} rowHeight={45} headerHeight={40} enableBrowserTooltips={true} />
                                    </div>
                                </div>
                            )}
                            {targetTableData && (
                                <div className="border rounded-lg bg-white overflow-hidden shadow-sm">
                                    <div className="bg-green-50 px-4 py-3 border-b border-green-100 flex justify-between items-center">
                                        <h5 className="text-sm font-bold text-green-800 flex items-center"><span className="bg-green-200 text-green-800 text-[10px] px-2 py-0.5 rounded mr-2 uppercase tracking-wide">Target</span> {targetTableData.table_name}</h5>
                                    </div>
                                    <div className="ag-theme-alpine" style={{ height: 300, width: '100%' }}>
                                        <AgGridReact rowData={targetTableData.data} columnDefs={targetTableData.columns.map(c => ({ field: c, headerName: c, flex: 1, minWidth: 120, tooltipField: c }))} defaultColDef={{ resizable: true, sortable: true }} rowHeight={45} headerHeight={40} enableBrowserTooltips={true} />
                                    </div>
                                </div>
                            )}
                            <div className="flex justify-end"><Button onClick={handleExport} variant="outline" className="text-green-700 border-green-200 hover:bg-green-50"><LiaFileSolid className="mr-2 h-4 w-4"/>Export Excel</Button></div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}