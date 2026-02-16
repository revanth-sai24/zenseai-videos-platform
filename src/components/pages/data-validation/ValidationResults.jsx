"use client";

import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    FiCheckCircle, 
    FiXCircle, 
    FiAlertTriangle, 
    FiChevronDown,
    FiChevronRight,
    FiDatabase,
    FiInfo,
    FiDownload
} from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import {
    setMultiTableResults,
    setValidationLoading,
    clearAllSelections
} from '@/store/slices/pipeline_validation/validationStepperSlice';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import protectedApiClient from '@/lib/protectedApiClient';

const ValidationResults = () => {
    const dispatch = useDispatch();
    const {
        selectedSource,
        selectedTarget,
        selectedTablePairs,
        multiTableResults,
        validationLoading,
        validationLevel,  // NEW
        userColumnMappings  // NEW
    } = useSelector((state) => state.validationStepper);

    const [expandedTables, setExpandedTables] = useState({});
    const [expandedSampleData, setExpandedSampleData] = useState({});
    const [loadingSampleData, setLoadingSampleData] = useState({});

    useEffect(() => {
        if (selectedTablePairs.length > 0) {
            runMultiTableValidation();
        }
    }, []);

    const runMultiTableValidation = async () => {
        dispatch(setValidationLoading(true));
        const results = [];

        try {
            for (let i = 0; i < selectedTablePairs.length; i++) {
                const pair = selectedTablePairs[i];
                try {
                    // Don't qualify table names - backend will handle it
                    const sourceTable = pair.source;
                    const targetTable = pair.target;
                    
                    // Build table pair key for user mappings
                    const tablePairKey = `${sourceTable}->${targetTable}`;
                    const pairUserMappings = userColumnMappings[tablePairKey] || null;
                    
                    // Validate row count
                    // const rowResponse = await axios.post(API_URLs.validation_validate_row_count, {
                    //     // user_id: 1,
                    //     source_connection: selectedSource.name,
                    //     target_connection: selectedTarget.name,
                    //     source_table: sourceTable,
                    //     target_table: targetTable,
                    // });
                    const rowCountPayload = {
                        source_connection: selectedSource.name,
                        target_connection: selectedTarget.name,
                        source_table: sourceTable,
                        target_table: targetTable,
                    }

                    const rowResponse = await protectedApiClient.pipelineValidation.validateRowCounts(
                        API_URLs.validation_validate_row_count,
                        rowCountPayload
                    );

                    // Validate columns
                    // const colResponse = await axios.post(API_URLs.validation_validate_columns, {
                    //     user_id: 1,
                    //     source_connection: selectedSource.name,
                    //     target_connection: selectedTarget.name,
                    //     source_table: sourceTable,
                    //     target_table: targetTable,
                    //     enhanced: true,
                    //     use_ai_matching: true,
                    // });
                    const colPayload={
                        // user_id: 1,
                        source_connection: selectedSource.name,
                        target_connection: selectedTarget.name,
                        source_table: sourceTable,
                        target_table: targetTable,
                        enhanced: true,
                        use_ai_matching: true,
                    }
                    const colResponse = await protectedApiClient.pipelineValidation.validateColumns(
                        API_URLs.validation_validate_columns,
                        colPayload
                    )
                    // ✅ Extract column mappings from Step 3 response
                    const columnMappingsFromStep3 = colResponse.data?.validation?.column_mappings || null;
                    console.log('♻️ Column mappings from Step 3:', columnMappingsFromStep3);

                    // Validate data content with NEW validation level support
                    let dataContentResult = null;
                    try {
                        const payload={
                            
                            source_connection: selectedSource.name,
                            target_connection: selectedTarget.name,
                            source_table: sourceTable,
                            target_table: targetTable,
                            validation_level: validationLevel,  // NEW: Use selected validation level
                            user_column_mappings: columnMappingsFromStep3 || pairUserMappings,  // ✅ REUSE: Pass mappings from Step 3
                        }
                        const dataResponse = await protectedApiClient.pipelineValidation.validateDataContent(
                            API_URLs.validation_validate_data_content,
                            payload
                        )
                        // const dataResponse = await axios.post(API_URLs.validation_validate_data_content, {
                        //     user_id: 1,
                        //     source_connection: selectedSource.name,
                        //     target_connection: selectedTarget.name,
                        //     source_table: sourceTable,
                        //     target_table: targetTable,
                        //     validation_level: validationLevel,  // NEW: Use selected validation level
                        //     user_column_mappings: columnMappingsFromStep3 || pairUserMappings,  // ✅ REUSE: Pass mappings from Step 3
                        // });
                        console.log('✅ Data content validation response:', dataResponse.data);
                        dataContentResult = dataResponse.data.success ? dataResponse.data.validation : null;
                    } catch (dataError) {
                        console.error('❌ Data content validation failed:', dataError);
                        console.error('Error details:', dataError.response?.data);
                        dataContentResult = {
                            error: dataError.message,
                            overall_confidence: 0,
                            validation_passed: false
                        };
                    }

                    // NEW: Get data type-based validation
                    let dataTypeValidation = null;
                    try {
                        // const dataTypeResponse = await axios.post(API_URLs.validation_validate_columns_by_datatype, {
                        //     user_id: 1,
                        //     source_connection: selectedSource.name,
                        //     target_connection: selectedTarget.name,
                        //     source_table: sourceTable,
                        //     target_table: targetTable,
                        //     user_column_mappings: pairUserMappings,  // Use same mappings
                        // });
                        const payload ={
                            source_connection: selectedSource.name,
                            target_connection: selectedTarget.name,
                            source_table: sourceTable,
                            target_table: targetTable,
                            user_column_mappings: pairUserMappings,  // Use same mappings
                        }
                        const dataTypeResponse = await protectedApiClient.pipelineValidation.validateColumnsByDataType(
                                        API_URLs.validation_validate_columns_by_datatype,
                                        payload
                                    )
                        console.log('✅ Data type validation response:', dataTypeResponse.data);
                        dataTypeValidation = dataTypeResponse.data.success ? dataTypeResponse.data : null;
                    } catch (dataTypeError) {
                        console.error('❌ Data type validation failed:', dataTypeError);
                        dataTypeValidation = { error: dataTypeError.message };
                    }

                    // Don't fetch sample data here - will be loaded on demand
                    const newResult = {
                        tablePair: pair,
                        rowCount: rowResponse.data.success ? rowResponse.data.validation : null,
                        columns: colResponse.data.success ? colResponse.data.validation : null,
                        dataContent: dataContentResult,
                        dataTypeValidation: dataTypeValidation,  // NEW: Add data type validation
                        sampleData: null, // Will be loaded on demand
                        error: null
                    };
                    console.log('📦 Result object:', newResult);

                    results.push(newResult);
                    
                    // Dispatch results immediately so UI updates as each validation completes
                    dispatch(setMultiTableResults([...results]));
                    
                } catch (error) {
                    const errorResult = {
                        tablePair: pair,
                        rowCount: null,
                        columns: null,
                        sampleData: null,
                        error: error.message
                    };
                    results.push(errorResult);
                    
                    // Dispatch even errors immediately
                    dispatch(setMultiTableResults([...results]));
                }
            }
        } catch (error) {
            console.error('Multi-table validation error:', error);
        } finally {
            dispatch(setValidationLoading(false));
        }
    };

    // Fetch sample data on demand
    const fetchSampleData = async (index) => {
        const result = multiTableResults[index];
        if (!result || result.sampleData || result.error) return;

        setLoadingSampleData(prev => ({ ...prev, [index]: true }));

        try {
            const payload ={
                source_connection: selectedSource.name,
                target_connection: selectedTarget.name,
                source_table: result.tablePair.source,
                target_table: result.tablePair.target,
                limit: 5
            }
            const sampleResponse = await protectedApiClient.pipelineValidation.getSampleData(
                API_URLs.validation_get_sample_data,
                payload
            )
            // const sampleResponse = await axios.post(API_URLs.validation_get_sample_data, {
            //     user_id: 1,
            //     source_connection: selectedSource.name,
            //     target_connection: selectedTarget.name,
            //     source_table: result.tablePair.source,
            //     target_table: result.tablePair.target,
            //     limit: 5
            // });

            // Update the specific result with sample data
            const updatedResults = [...multiTableResults];
            updatedResults[index] = {
                ...updatedResults[index],
                sampleData: sampleResponse.data.success ? sampleResponse.data : null
            };
            dispatch(setMultiTableResults(updatedResults));
        } catch (error) {
            console.error('Error fetching sample data:', error);
        } finally {
            setLoadingSampleData(prev => ({ ...prev, [index]: false }));
        }
    };

    const toggleTableExpansion = (index) => {
        setExpandedTables(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const handleReset = () => {
        dispatch(clearAllSelections());
    };

    const handleDownloadIndividualPDF = (result, index) => {
        // Create PDF for individual table pair validation
        const printWindow = window.open('', '', 'width=1400,height=900');
        
        const generateSampleDataTable = (sampleData, isSource) => {
            const data = isSource ? sampleData.source_data : sampleData.target_data;
            const title = isSource ? 'Source' : 'Target';
            const tableName = isSource ? result.tablePair.source : result.tablePair.target;
            
            if (!data || !data.rows || data.rows.length === 0) {
                return `<div class="text-muted">No ${title.toLowerCase()} data available</div>`;
            }

            return `
                <div style="margin-bottom: 20px;">
                    <h4 style="color: ${isSource ? '#1e3a8a' : '#10b981'}; margin-bottom: 10px;">
                        ${title}: ${tableName}
                    </h4>
                    <table style="font-size: 10px;">
                        <thead>
                            <tr>
                                ${data.columns.map(col => `<th style="background: ${isSource ? '#1e3a8a' : '#10b981'};">${col}</th>`).join('')}
                            </tr>
                        </thead>
                        <tbody>
                            ${data.rows.map(row => `
                                <tr>
                                    ${row.map(cell => `<td>${cell === null ? '<span class="null-value">NULL</span>' : cell}</td>`).join('')}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    <p class="text-muted" style="margin-top: 5px;">Showing ${data.row_count || data.rows.length} rows</p>
                </div>
            `;
        };

        printWindow.document.write(`
            <html>
                <head>
                    <title>Validation Report - ${result.tablePair.source} → ${result.tablePair.target}</title>
                    <style>
                        @page {
                            size: A4 landscape;
                            margin: 10mm;
                        }
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body { 
                            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                            padding: 15px; 
                            line-height: 1.3; 
                            color: #1f2937;
                            background: #fff;
                            font-size: 10px;
                        }
                        h1 { 
                            color: #1e40af; 
                            border-bottom: 4px solid #1e40af; 
                            padding-bottom: 12px; 
                            margin-bottom: 20px; 
                            font-size: 24px;
                        }
                        h2 { 
                            color: #1e3a8a; 
                            margin-top: 20px; 
                            margin-bottom: 15px; 
                            border-left: 5px solid #1e3a8a; 
                            padding-left: 12px; 
                            font-size: 18px;
                        }
                        h3 { 
                            color: #4b5563; 
                            margin-top: 15px; 
                            margin-bottom: 8px;
                            font-size: 14px;
                        }
                        h4 {
                            color: #6b7280;
                            margin-top: 12px;
                            margin-bottom: 8px;
                            font-size: 12px;
                            font-weight: 600;
                        }
                        .header-section {
                            background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
                            padding: 15px;
                            border-radius: 8px;
                            margin-bottom: 20px;
                            border: 2px solid #1e3a8a;
                        }
                        .section { 
                            margin: 20px 0; 
                            padding: 15px; 
                            background: #f9fafb; 
                            border-radius: 8px; 
                            border: 1px solid #e5e7eb;
                        }
                        .info-row { 
                            margin: 8px 0; 
                            display: flex;
                            align-items: center;
                        }
                        .label { 
                            font-weight: 600; 
                            color: #374151; 
                            min-width: 150px;
                        }
                        .value {
                            color: #1f2937;
                        }
                        table { 
                            width: 100%; 
                            border-collapse: collapse; 
                            margin: 12px 0; 
                            font-size: 9px;
                        }
                        th, td { 
                            border: 1px solid #d1d5db; 
                            padding: 8px 6px; 
                            text-align: left; 
                        }
                        th { 
                            background: #1e3a8a; 
                            color: white; 
                            font-weight: 600; 
                            text-transform: uppercase;
                            font-size: 9px;
                        }
                        tr:nth-child(even) { background: #f9fafb; }
                        tr:hover { background: #f3f4f6; }
                        .success { 
                            color: #10b981; 
                            font-weight: bold; 
                        }
                        .success::before {
                            content: "✓ ";
                        }
                        .error { 
                            color: #ef4444; 
                            font-weight: bold; 
                        }
                        .error::before {
                            content: "✗ ";
                        }
                        .badge {
                            display: inline-block;
                            padding: 3px 10px;
                            border-radius: 10px;
                            font-size: 9px;
                            font-weight: 600;
                            text-transform: uppercase;
                        }
                        .badge-success {
                            background: #d1fae5;
                            color: #065f46;
                        }
                        .badge-error {
                            background: #fee2e2;
                            color: #991b1b;
                        }
                        .timestamp { 
                            color: #6b7280; 
                            font-size: 10px; 
                            margin-top: 30px; 
                            text-align: center; 
                            border-top: 2px solid #e5e7eb; 
                            padding-top: 15px; 
                        }
                        .text-muted {
                            color: #9ca3af;
                            font-style: italic;
                            font-size: 10px;
                        }
                        .null-value {
                            color: #9ca3af;
                            font-style: italic;
                            font-size: 8px;
                        }
                        @media print {
                            @page {
                                size: A4 landscape;
                                margin: 8mm;
                            }
                            body { 
                                padding: 8px; 
                                font-size: 9px;
                            }
                            .section { 
                                page-break-inside: avoid; 
                                margin: 12px 0;
                                padding: 10px;
                            }
                            h1 { 
                                font-size: 18px; 
                                page-break-after: avoid;
                                margin-bottom: 15px;
                            }
                            h2 {
                                font-size: 14px;
                                page-break-after: avoid;
                            }
                            h3 {
                                font-size: 12px;
                                page-break-after: avoid;
                            }
                            table {
                                page-break-inside: auto;
                                font-size: 8px;
                            }
                            tr {
                                page-break-inside: avoid;
                                page-break-after: auto;
                            }
                            th, td {
                                padding: 6px 4px;
                            }
                        }
                    </style>
                </head>
                <body>
                    <h1>📊 Validation Report</h1>
                    
                    <div class="header-section">
                        <h2 style="margin-top: 0; border: none; padding: 0;">Table Pair: ${result.tablePair.source} → ${result.tablePair.target}</h2>
                        <div class="info-row">
                            <span class="label">Source Connection:</span>
                            <span class="value">${selectedSource?.name || 'N/A'} (${selectedSource?.type || 'N/A'})</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Target Connection:</span>
                            <span class="value">${selectedTarget?.name || 'N/A'} (${selectedTarget?.type || 'N/A'})</span>
                        </div>
                    </div>

                    ${result.rowCount ? `
                        <div class="section">
                            <h3>Row Count Validation</h3>
                            <div class="info-row">
                                <span class="label">Source Rows:</span>
                                <span class="value">${result.rowCount.source_count?.toLocaleString() || 'N/A'}</span>
                            </div>
                            <div class="info-row">
                                <span class="label">Target Rows:</span>
                                <span class="value">${result.rowCount.target_count?.toLocaleString() || 'N/A'}</span>
                            </div>
                            <div class="info-row">
                                <span class="label">Status:</span>
                                <span class="${result.rowCount.match ? 'success' : 'error'}">${result.rowCount.match ? 'Matched' : 'Mismatched'}</span>
                            </div>
                        </div>
                    ` : ''}

                    ${result.columns ? `
                        <div class="section">
                            <h3>Column Validation Summary</h3>
                            <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin: 15px 0;">
                                <div style="background: #f9fafb; padding: 10px; border-radius: 6px; text-align: center;">
                                    <div style="font-size: 10px; color: #6b7280;">Total</div>
                                    <div style="font-size: 20px; font-weight: bold;">${result.columns.total_columns || 0}</div>
                                </div>
                                <div style="background: #d1fae5; padding: 10px; border-radius: 6px; text-align: center;">
                                    <div style="font-size: 10px; color: #065f46;">Matched</div>
                                    <div style="font-size: 20px; font-weight: bold; color: #10b981;">${result.columns.matched_columns || 0}</div>
                                </div>
                                <div style="background: #fee2e2; padding: 10px; border-radius: 6px; text-align: center;">
                                    <div style="font-size: 10px; color: #991b1b;">Mismatched</div>
                                    <div style="font-size: 20px; font-weight: bold; color: #ef4444;">${result.columns.mismatched_columns || 0}</div>
                                </div>
                                <div style="background: #fef3c7; padding: 10px; border-radius: 6px; text-align: center;">
                                    <div style="font-size: 10px; color: #92400e;">Missing</div>
                                    <div style="font-size: 20px; font-weight: bold; color: #f59e0b;">${result.columns.missing_in_target || 0}</div>
                                </div>
                                <div style="background: #dbeafe; padding: 10px; border-radius: 6px; text-align: center;">
                                    <div style="font-size: 10px; color: #1e40af;">Extra</div>
                                    <div style="font-size: 20px; font-weight: bold; color: #1e3a8a;">${result.columns.extra_in_target || 0}</div>
                                </div>
                            </div>

                            ${result.columns.validations && result.columns.validations.length > 0 ? `
                                <div style="margin-top: 20px;">
                                    <h4>Detailed Column Comparison</h4>
                                    <table style="font-size: 9px;">
                                        <thead>
                                            <tr>
                                                <th style="background: #1e3a8a;">Source Column</th>
                                                <th style="background: #1e3a8a;">Target Column</th>
                                                <th style="background: #1e3a8a;">Source Type</th>
                                                <th style="background: #1e3a8a;">Target Type</th>
                                                <th style="background: #1e3a8a;">NULL Δ</th>
                                                <th style="background: #1e3a8a;">Distinct Δ</th>
                                                <th style="background: #1e3a8a;">Range</th>
                                                <th style="background: #1e3a8a;">Mean</th>
                                                <th style="background: #1e3a8a;">Median</th>
                                                <th style="background: #1e3a8a;">Std Dev</th>
                                                <th style="background: #1e3a8a;">LLM Match</th>
                                                <th style="background: #1e3a8a;">Status</th>
                                                <th style="background: #1e3a8a;">Details</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${result.columns.validations.map(validation => `
                                                <tr>
                                                    <td>${validation.source_column || '-'}</td>
                                                    <td>${validation.target_column || '-'}</td>
                                                    <td style="font-size: 8px;">${validation.source_type || '-'}</td>
                                                    <td style="font-size: 8px;">${validation.target_type || '-'}</td>
                                                    <td style="text-align: center;">
                                                        ${validation.source_null_count !== undefined && validation.target_null_count !== undefined ? 
                                                            (validation.source_null_count === validation.target_null_count ? 
                                                                '<span style="color: #10b981; font-weight: bold;">✓</span>' : 
                                                                '<span style="color: #ef4444; font-weight: bold;">Δ ' + Math.abs(validation.source_null_count - validation.target_null_count) + '</span>'
                                                            ) : '-'
                                                        }
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${validation.source_distinct_count !== undefined && validation.target_distinct_count !== undefined ? 
                                                            (validation.source_distinct_count === validation.target_distinct_count ? 
                                                                '<span style="color: #10b981; font-weight: bold;">✓</span>' : 
                                                                '<span style="color: #f59e0b; font-weight: bold;">Δ ' + Math.abs(validation.source_distinct_count - validation.target_distinct_count) + '</span>'
                                                            ) : '-'
                                                        }
                                                    </td>
                                                    <td style="font-size: 8px;">
                                                        ${(validation.source_min !== undefined && validation.source_max !== undefined) ? 
                                                            '<span style="color: #1e3a8a;">S:</span> ' + validation.source_min + ' - ' + validation.source_max : 
                                                            (validation.target_min !== undefined && validation.target_max !== undefined) ? 
                                                            '<span style="color: #10b981;">T:</span> ' + validation.target_min + ' - ' + validation.target_max : 
                                                            '-'
                                                        }
                                                    </td>
                                                    <td style="text-align: center; font-size: 8px;">
                                                        ${validation.source_mean !== undefined ? 
                                                            '<span style="color: #1e3a8a;">S:</span> ' + validation.source_mean : 
                                                            validation.target_mean !== undefined ? 
                                                            '<span style="color: #10b981;">T:</span> ' + validation.target_mean : 
                                                            '-'
                                                        }
                                                    </td>
                                                    <td style="text-align: center; font-size: 8px;">
                                                        ${validation.source_median !== undefined ? 
                                                            '<span style="color: #1e3a8a;">S:</span> ' + validation.source_median : 
                                                            validation.target_median !== undefined ? 
                                                            '<span style="color: #10b981;">T:</span> ' + validation.target_median : 
                                                            '-'
                                                        }
                                                    </td>
                                                    <td style="text-align: center; font-size: 8px;">
                                                        ${validation.source_stddev !== undefined ? 
                                                            '<span style="color: #1e3a8a;">S:</span> ' + validation.source_stddev : 
                                                            validation.target_stddev !== undefined ? 
                                                            '<span style="color: #10b981;">T:</span> ' + validation.target_stddev : 
                                                            '-'
                                                        }
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${validation.ai_match_confidence !== undefined && validation.ai_match_confidence > 0 ? 
                                                            '<div style="font-size: 8px;"><strong>' + 
                                                            (validation.ai_match_type === 'exact' ? '✓ Exact' :
                                                             validation.ai_match_type === 'semantic' ? '🤖 AI' :
                                                             validation.ai_match_type === 'abbreviation' ? '🔤 Abbr' : 'Match') + 
                                                            '</strong><br>' + (validation.ai_match_confidence * 100).toFixed(0) + '%</div>' : 
                                                            '-'
                                                        }
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${validation.status === 'MATCHED' ? '<span class="badge badge-success">Match</span>' : 
                                                          validation.status === 'MISMATCH' ? '<span class="badge badge-error">Mismatch</span>' : 
                                                          validation.status === 'MISSING_IN_TARGET' ? '<span style="background: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 8px; font-size: 9px;">Missing</span>' :
                                                          validation.status === 'EXTRA_IN_TARGET' ? '<span style="background: #dbeafe; color: #1e40af; padding: 4px 8px; border-radius: 8px; font-size: 9px;">Extra</span>' :
                                                          validation.status}
                                                    </td>
                                                    <td style="font-size: 7px; max-width: 200px;">
                                                        ${validation.mismatch_reasons && validation.mismatch_reasons.length > 0 ? 
                                                            '<div style="background: #fef3c7; padding: 4px 6px; border-radius: 4px; border-left: 3px solid #f59e0b;"><ul style="margin: 0; padding-left: 12px; text-align: left;">' + 
                                                            validation.mismatch_reasons.map(reason => '<li style="margin: 2px 0;">' + reason + '</li>').join('') + 
                                                            '</ul></div>' : 
                                                            (validation.validation_summary ? 
                                                                '<div style="color: #10b981; font-weight: bold;">✓ ' + validation.validation_summary + '</div>' : 
                                                                '-'
                                                            )
                                                        }
                                                    </td>
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                </div>
                            ` : ''}
                        </div>
                    ` : ''}

                    ${result.dataContent && !result.dataContent.error && result.dataContent.overall_confidence > 0 ? `
                        <div class="section">
                            <h3>📊 Data Content Validation</h3>
                            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
                                <div class="badge ${result.dataContent.validation_passed ? 'badge-success' : 'badge-error'}">
                                    ${result.dataContent.validation_passed ? '✓ PASSED' : '✗ FAILED'}
                                </div>
                                <div style="background: #dbeafe; padding: 8px 12px; border-radius: 6px; border: 2px solid #1e3a8a;">
                                    <strong>Overall Confidence: ${result.dataContent.overall_confidence}%</strong>
                                </div>
                            </div>
                            
                            <p style="font-size: 11px; color: #4b5563; margin-bottom: 15px;">
                                Compares actual data values between source and target tables using aggregate functions, 
                                statistical analysis, and data integrity checks.
                            </p>

                            <div style="display: grid; grid-template-columns: 1fr; gap: 10px; margin: 15px 0;">
                                ${result.dataContent.checks.row_count && result.dataContent.checks.row_count.success ? `
                                    <div style="background: ${result.dataContent.checks.row_count.match ? '#d1fae5' : '#fee2e2'}; 
                                                padding: 12px; border-radius: 6px; 
                                                border-left: 4px solid ${result.dataContent.checks.row_count.match ? '#10b981' : '#ef4444'};">
                                        <div style="font-weight: 600; font-size: 12px;">
                                            ${result.dataContent.checks.row_count.match ? '✅' : '❌'} Row Count Validation
                                        </div>
                                        <div style="font-size: 10px; color: #4b5563; margin-top: 5px;">
                                            Source: ${result.dataContent.checks.row_count.source_count.toLocaleString()} rows | 
                                            Target: ${result.dataContent.checks.row_count.target_count.toLocaleString()} rows
                                            ${!result.dataContent.checks.row_count.match ? 
                                                ` (Difference: ${Math.abs(result.dataContent.checks.row_count.difference).toLocaleString()} rows)` 
                                                : ''}
                                        </div>
                                    </div>
                                ` : ''}

                                ${result.dataContent.checks.aggregates && result.dataContent.checks.aggregates.status === 'completed' ? `
                                    <div style="background: ${result.dataContent.checks.aggregates.aggregate_confidence >= 95 ? '#d1fae5' : 
                                                              result.dataContent.checks.aggregates.aggregate_confidence >= 70 ? '#fef3c7' : '#fee2e2'}; 
                                                padding: 12px; border-radius: 6px; 
                                                border-left: 4px solid ${result.dataContent.checks.aggregates.aggregate_confidence >= 95 ? '#10b981' : 
                                                                        result.dataContent.checks.aggregates.aggregate_confidence >= 70 ? '#f59e0b' : '#ef4444'};">
                                        <div style="font-weight: 600; font-size: 12px;">
                                            🔢 Numeric Aggregates (SUM, AVG, MIN, MAX)
                                        </div>
                                        <div style="font-size: 10px; color: #4b5563; margin-top: 5px;">
                                            Confidence: ${result.dataContent.checks.aggregates.aggregate_confidence}% | 
                                            Compared ${result.dataContent.checks.aggregates.columns_compared} numeric columns
                                        </div>
                                    </div>
                                ` : ''}

                                ${result.dataContent.checks.statistics && result.dataContent.checks.statistics.status === 'completed' ? `
                                    <div style="background: ${result.dataContent.checks.statistics.statistical_confidence >= 95 ? '#d1fae5' : 
                                                              result.dataContent.checks.statistics.statistical_confidence >= 70 ? '#fef3c7' : '#fee2e2'}; 
                                                padding: 12px; border-radius: 6px; 
                                                border-left: 4px solid ${result.dataContent.checks.statistics.statistical_confidence >= 95 ? '#10b981' : 
                                                                        result.dataContent.checks.statistics.statistical_confidence >= 70 ? '#f59e0b' : '#ef4444'};">
                                        <div style="font-weight: 600; font-size: 12px;">
                                            📊 Data Distribution (NULL & Distinct Counts)
                                        </div>
                                        <div style="font-size: 10px; color: #4b5563; margin-top: 5px;">
                                            Confidence: ${result.dataContent.checks.statistics.statistical_confidence}% | 
                                            Analyzed ${result.dataContent.checks.statistics.columns_compared} columns
                                        </div>
                                    </div>
                                ` : ''}

                                ${result.dataContent.checks.hash_integrity ? `
                                    <div style="background: ${result.dataContent.checks.hash_integrity.status === 'passed' ? '#d1fae5' : '#fee2e2'}; 
                                                padding: 12px; border-radius: 6px; 
                                                border-left: 4px solid ${result.dataContent.checks.hash_integrity.status === 'passed' ? '#10b981' : '#ef4444'};">
                                        <div style="font-weight: 600; font-size: 12px;">
                                            ${result.dataContent.checks.hash_integrity.status === 'passed' ? '✅' : '❌'} 
                                            Complete Data Integrity (Hash Validation)
                                            <span style="background: #e0e7ff; color: #4338ca; padding: 2px 6px; border-radius: 4px; font-size: 9px; margin-left: 8px;">COMPREHENSIVE</span>
                                        </div>
                                        <div style="font-size: 10px; color: #4b5563; margin-top: 5px;">
                                            Validated ${result.dataContent.checks.hash_integrity.total_rows_validated?.toLocaleString() || 'N/A'} rows 
                                            in ${result.dataContent.checks.hash_integrity.total_batches || 'N/A'} batches
                                        </div>
                                    </div>
                                ` : ''}
                            </div>

                            ${result.dataContent.checks.aggregates && result.dataContent.checks.aggregates.results && result.dataContent.checks.aggregates.results.length > 0 ? `
                                <div style="margin-top: 20px; page-break-before: always;">
                                    <h4>Detailed Aggregate Comparison</h4>
                                    <table style="font-size: 9px;">
                                        <thead>
                                            <tr>
                                                <th style="background: #7c3aed;">Column Pair</th>
                                                <th style="background: #7c3aed;">SUM Match</th>
                                                <th style="background: #7c3aed;">AVG Match</th>
                                                <th style="background: #7c3aed;">MIN Match</th>
                                                <th style="background: #7c3aed;">MAX Match</th>
                                                <th style="background: #7c3aed;">Overall</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${result.dataContent.checks.aggregates.results.map(agg => `
                                                <tr style="${agg.overall_match >= 95 ? '' : 'background: #fef3c7;'}">
                                                    <td style="font-weight: 600;">
                                                        ${agg.source_column} → ${agg.target_column}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${agg.sum_match !== undefined ? (agg.sum_match >= 99 ? '✓ ' : '') + agg.sum_match.toFixed(1) + '%' : '-'}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${agg.avg_match !== undefined ? (agg.avg_match >= 99 ? '✓ ' : '') + agg.avg_match.toFixed(1) + '%' : '-'}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${agg.min_match !== undefined ? (agg.min_match >= 99 ? '✓ ' : '') + agg.min_match.toFixed(1) + '%' : '-'}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${agg.max_match !== undefined ? (agg.max_match >= 99 ? '✓ ' : '') + agg.max_match.toFixed(1) + '%' : '-'}
                                                    </td>
                                                    <td style="text-align: center; font-weight: bold; 
                                                        color: ${agg.overall_match >= 95 ? '#10b981' : agg.overall_match >= 70 ? '#f59e0b' : '#ef4444'};">
                                                        ${agg.overall_match.toFixed(1)}%
                                                    </td>
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                </div>
                            ` : ''}

                            ${result.dataContent.checks.statistics && result.dataContent.checks.statistics.results && result.dataContent.checks.statistics.results.length > 0 ? `
                                <div style="margin-top: 20px; page-break-before: always;">
                                    <h4>Detailed Statistical Comparison (NULL & Distinct Counts)</h4>
                                    <table style="font-size: 9px;">
                                        <thead>
                                            <tr>
                                                <th style="background: #7c3aed;">Column Pair</th>
                                                <th style="background: #7c3aed;">Source NULL</th>
                                                <th style="background: #7c3aed;">Target NULL</th>
                                                <th style="background: #7c3aed;">NULL Match</th>
                                                <th style="background: #7c3aed;">Source Distinct</th>
                                                <th style="background: #7c3aed;">Target Distinct</th>
                                                <th style="background: #7c3aed;">Distinct Match</th>
                                                <th style="background: #7c3aed;">Overall</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${result.dataContent.checks.statistics.results.map(stat => `
                                                <tr style="${stat.overall_match >= 95 ? '' : 'background: #fef3c7;'}">
                                                    <td style="font-weight: 600;">
                                                        ${stat.source_column} → ${stat.target_column}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${stat.source_null_count !== undefined ? stat.source_null_count.toLocaleString() : '-'}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${stat.target_null_count !== undefined ? stat.target_null_count.toLocaleString() : '-'}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${stat.null_match !== undefined ? (stat.null_match >= 99 ? '✓ ' : '') + stat.null_match.toFixed(1) + '%' : '-'}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${stat.source_distinct_count !== undefined ? stat.source_distinct_count.toLocaleString() : '-'}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${stat.target_distinct_count !== undefined ? stat.target_distinct_count.toLocaleString() : '-'}
                                                    </td>
                                                    <td style="text-align: center;">
                                                        ${stat.distinct_match !== undefined ? (stat.distinct_match >= 99 ? '✓ ' : '') + stat.distinct_match.toFixed(1) + '%' : '-'}
                                                    </td>
                                                    <td style="text-align: center; font-weight: bold; 
                                                        color: ${stat.overall_match >= 95 ? '#10b981' : stat.overall_match >= 70 ? '#f59e0b' : '#ef4444'};">
                                                        ${stat.overall_match.toFixed(1)}%
                                                    </td>
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                </div>
                            ` : ''}
                        </div>
                    ` : ''}

                    ${result.sampleData ? `
                        <div class="section">
                            <h3>Sample Data</h3>
                            ${generateSampleDataTable(result.sampleData, true)}
                            ${generateSampleDataTable(result.sampleData, false)}
                        </div>
                    ` : '<div class="section"><h3>Sample Data</h3><p class="text-muted">Sample data not loaded. Click "View Sample Data" to load it.</p></div>'}

                    <div class="timestamp">
                        <strong>Report Generated:</strong> ${new Date().toLocaleString()}<br>
                        <small>Pipeline Validator Agent - Individual Validation Report</small>
                    </div>
                </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
    };

    const handleDownloadPDF = () => {
        // Create comprehensive PDF with all validation results and sample data
        const printWindow = window.open('', '', 'width=1400,height=900');
        
        const generateSampleDataTable = (sampleData, isSource) => {
            const data = isSource ? sampleData?.source_data : sampleData?.target_data;
            const tableName = isSource ? 'Source Sample Data' : 'Target Sample Data';
            
            if (!data || !data.columns || !data.rows || data.rows.length === 0) {
                return `<p class="text-muted">No ${tableName.toLowerCase()} available</p>`;
            }
            
            // Determine optimal column width based on number of columns
            const columnCount = data.columns.length;
            let columnWidth = '120px';
            if (columnCount > 20) {
                columnWidth = '70px';
            } else if (columnCount > 15) {
                columnWidth = '80px';
            } else if (columnCount > 10) {
                columnWidth = '100px';
            }
            
            return `
                <div style="page-break-before: always; margin-top: 20px;">
                    <h4>${tableName} <span style="color: #6b7280; font-weight: normal; font-size: 11px;">(${data.columns.length} columns × ${data.rows.length} rows)</span></h4>
                    <div style="width: 100%; overflow: visible; margin: 15px 0;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 9px; table-layout: fixed;">
                            <thead>
                                <tr style="background: #6b7280; color: white;">
                                    ${data.columns.map((col, idx) => `
                                        <th style="
                                            padding: 8px 4px; 
                                            border: 1px solid #d1d5db; 
                                            font-weight: 600;
                                            font-size: 8px;
                                            text-align: left;
                                            word-wrap: break-word;
                                            overflow-wrap: break-word;
                                            hyphens: auto;
                                            max-width: ${columnWidth};
                                        ">
                                            ${col}
                                        </th>
                                    `).join('')}
                                </tr>
                            </thead>
                            <tbody>
                                ${data.rows.map((row, rowIdx) => `
                                    <tr style="${rowIdx % 2 === 0 ? 'background: #f9fafb;' : 'background: white;'}">
                                        ${row.map(cell => `
                                            <td style="
                                                padding: 6px 4px; 
                                                border: 1px solid #d1d5db;
                                                font-size: 8px;
                                                word-wrap: break-word;
                                                overflow-wrap: break-word;
                                                hyphens: auto;
                                                max-width: ${columnWidth};
                                                line-height: 1.3;
                                            ">
                                                ${cell !== null && cell !== undefined 
                                                    ? String(cell)
                                                    : '<span style="color: #9ca3af; font-style: italic; font-size: 7px;">NULL</span>'
                                                }
                                            </td>
                                        `).join('')}
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        };

        printWindow.document.write(`
            <html>
                <head>
                    <title>Complete Pipeline Validation Report</title>
                    <style>
                        @page {
                            size: A4 landscape;
                            margin: 15mm;
                        }
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body { 
                            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                            padding: 20px; 
                            line-height: 1.4; 
                            color: #1f2937;
                            background: #fff;
                            font-size: 11px;
                        }
                        h1 { 
                            color: #1e40af; 
                            border-bottom: 4px solid #1e40af; 
                            padding-bottom: 15px; 
                            margin-bottom: 30px; 
                            font-size: 28px;
                        }
                        h2 { 
                            color: #1e3a8a; 
                            margin-top: 30px; 
                            margin-bottom: 20px; 
                            border-left: 5px solid #1e3a8a; 
                            padding-left: 15px; 
                            font-size: 20px;
                        }
                        h3 { 
                            color: #4b5563; 
                            margin-top: 20px; 
                            margin-bottom: 10px;
                            font-size: 16px;
                        }
                        h4 {
                            color: #6b7280;
                            margin-top: 15px;
                            margin-bottom: 10px;
                            font-size: 14px;
                            font-weight: 600;
                        }
                        .header-section {
                            background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
                            padding: 20px;
                            border-radius: 10px;
                            margin-bottom: 25px;
                            border: 2px solid #1e3a8a;
                        }
                        .summary-grid {
                            display: grid;
                            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                            gap: 15px;
                            margin: 20px 0;
                        }
                        .stat-card {
                            background: #f9fafb;
                            padding: 15px;
                            border-radius: 8px;
                            border-left: 4px solid #1e3a8a;
                        }
                        .stat-label {
                            font-size: 12px;
                            color: #6b7280;
                            text-transform: uppercase;
                            font-weight: 600;
                        }
                        .stat-value {
                            font-size: 24px;
                            font-weight: bold;
                            color: #1f2937;
                            margin-top: 5px;
                        }
                        .section { 
                            margin: 25px 0; 
                            padding: 20px; 
                            background: #f9fafb; 
                            border-radius: 10px; 
                            border: 1px solid #e5e7eb;
                        }
                        .validation-card {
                            background: white;
                            padding: 20px;
                            margin: 15px 0;
                            border-radius: 8px;
                            border: 2px solid #e5e7eb;
                            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                        }
                        .info-row { 
                            margin: 10px 0; 
                            display: flex;
                            align-items: center;
                        }
                        .label { 
                            font-weight: 600; 
                            color: #374151; 
                            min-width: 150px;
                        }
                        .value {
                            color: #1f2937;
                        }
                        table { 
                            width: 100%; 
                            border-collapse: collapse; 
                            margin: 15px 0; 
                            font-size: 13px;
                        }
                        th, td { 
                            border: 1px solid #d1d5db; 
                            padding: 12px 10px; 
                            text-align: left; 
                        }
                        th { 
                            background: #1e3a8a; 
                            color: white; 
                            font-weight: 600; 
                            text-transform: uppercase;
                            font-size: 11px;
                        }
                        tr:nth-child(even) { background: #f9fafb; }
                        tr:hover { background: #f3f4f6; }
                        .success { 
                            color: #10b981; 
                            font-weight: bold; 
                        }
                        .success::before {
                            content: "✓ ";
                        }
                        .error { 
                            color: #ef4444; 
                            font-weight: bold; 
                        }
                        .error::before {
                            content: "✗ ";
                        }
                        .warning { 
                            color: #f59e0b; 
                            font-weight: bold; 
                        }
                        .badge {
                            display: inline-block;
                            padding: 4px 12px;
                            border-radius: 12px;
                            font-size: 11px;
                            font-weight: 600;
                            text-transform: uppercase;
                        }
                        .badge-success {
                            background: #d1fae5;
                            color: #065f46;
                        }
                        .badge-error {
                            background: #fee2e2;
                            color: #991b1b;
                        }
                        .badge-warning {
                            background: #fef3c7;
                            color: #92400e;
                        }
                        .timestamp { 
                            color: #6b7280; 
                            font-size: 12px; 
                            margin-top: 40px; 
                            text-align: center; 
                            border-top: 2px solid #e5e7eb; 
                            padding-top: 20px; 
                        }
                        .text-muted {
                            color: #9ca3af;
                            font-style: italic;
                            font-size: 12px;
                        }
                        .columns-list {
                            background: #f3f4f6;
                            padding: 10px;
                            border-radius: 6px;
                            margin: 10px 0;
                        }
                        .null-value {
                            color: #9ca3af;
                            font-style: italic;
                            font-size: 10px;
                        }
                        @media print {
                            @page {
                                size: A4 landscape;
                                margin: 10mm;
                            }
                            body { 
                                padding: 10px; 
                                font-size: 10px;
                            }
                            .section, .validation-card { 
                                page-break-inside: avoid; 
                            }
                            h1 { 
                                font-size: 20px; 
                                page-break-after: avoid;
                            }
                            h2 { 
                                font-size: 16px; 
                                page-break-after: avoid;
                            }
                            h3 {
                                page-break-after: avoid;
                            }
                            table {
                                page-break-inside: auto;
                            }
                            tr {
                                page-break-inside: avoid;
                                page-break-after: auto;
                            }
                        }
                    </style>
                </head>
                <body>
                    <h1>📊 Complete Pipeline Validation Report</h1>
                    
                    <div class="header-section">
                        <h2 style="margin-top: 0; border: none; padding: 0;">Connection Details</h2>
                        <div class="info-row">
                            <span class="label">Source Connection:</span>
                            <span class="value">${selectedSource?.name || 'N/A'} (${selectedSource?.type || 'N/A'})</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Target Connection:</span>
                            <span class="value">${selectedTarget?.name || 'N/A'} (${selectedTarget?.type || 'N/A'})</span>
                        </div>
                        <div class="info-row">
                            <span class="label">Total Tables Validated:</span>
                            <span class="value"><strong>${selectedTablePairs?.length || 0}</strong></span>
                        </div>
                    </div>

                    <div class="summary-grid">
                        <div class="stat-card">
                            <div class="stat-label">Row Count Matches</div>
                            <div class="stat-value" style="color: #10b981;">${stats.rowMatches}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Row Count Mismatches</div>
                            <div class="stat-value" style="color: #ef4444;">${stats.rowMismatches}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Matched Columns</div>
                            <div class="stat-value" style="color: #10b981;">${stats.totalMatched}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Mismatched Columns</div>
                            <div class="stat-value" style="color: #f59e0b;">${stats.totalMismatched}</div>
                        </div>
                    </div>

                    ${multiTableResults.map((result, idx) => `
                        <div class="validation-card">
                            <h3 style="color: #1e40af; font-size: 18px; margin-bottom: 15px;">
                                Table Pair ${idx + 1}: ${result.tablePair.source} → ${result.tablePair.target}
                            </h3>
                            
                            <div style="margin: 15px 0;">
                                <span class="badge ${result.rowCount?.match ? 'badge-success' : 'badge-error'}">
                                    ${result.rowCount?.match ? 'ROW COUNT: MATCHED' : 'ROW COUNT: MISMATCHED'}
                                </span>
                                ${result.columns ? `
                                    <span class="badge ${result.columns.matched_columns === result.columns.total_columns ? 'badge-success' : 'badge-warning'}" style="margin-left: 10px;">
                                        ${result.columns.matched_columns === result.columns.total_columns ? 'COLUMNS: MATCHED' : 'COLUMNS: MISMATCHED'}
                                    </span>
                                ` : ''}
                            </div>

                            <div class="section">
                                <h3>Row Count Validation</h3>
                                <div class="info-row">
                                    <span class="label">Source Rows:</span>
                                    <span class="value">${result.rowCount?.source_count?.toLocaleString() || 'N/A'}</span>
                                </div>
                                <div class="info-row">
                                    <span class="label">Target Rows:</span>
                                    <span class="value">${result.rowCount?.target_count?.toLocaleString() || 'N/A'}</span>
                                </div>
                                <div class="info-row">
                                    <span class="label">Status:</span>
                                    <span class="${result.rowCount?.match ? 'success' : 'error'}">${result.rowCount?.match ? 'Matched' : 'Mismatched'}</span>
                                </div>
                            </div>

                            ${result.columns ? `
                                <div class="section">
                                    <h3>Column Validation Summary</h3>
                                    <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin: 15px 0;">
                                        <div style="background: #f9fafb; padding: 10px; border-radius: 6px; text-align: center; border: 1px solid #e5e7eb;">
                                            <div style="font-size: 10px; color: #6b7280; text-transform: uppercase; font-weight: 600;">Total</div>
                                            <div style="font-size: 20px; font-weight: bold; color: #1f2937; margin-top: 5px;">${result.columns.total_columns || 0}</div>
                                        </div>
                                        <div style="background: #d1fae5; padding: 10px; border-radius: 6px; text-align: center; border: 1px solid #10b981;">
                                            <div style="font-size: 10px; color: #065f46; text-transform: uppercase; font-weight: 600;">Matched</div>
                                            <div style="font-size: 20px; font-weight: bold; color: #10b981; margin-top: 5px;">${result.columns.matched_columns || 0}</div>
                                        </div>
                                        <div style="background: #fee2e2; padding: 10px; border-radius: 6px; text-align: center; border: 1px solid #ef4444;">
                                            <div style="font-size: 10px; color: #991b1b; text-transform: uppercase; font-weight: 600;">Mismatched</div>
                                            <div style="font-size: 20px; font-weight: bold; color: #ef4444; margin-top: 5px;">${result.columns.mismatched_columns || 0}</div>
                                        </div>
                                        <div style="background: #fef3c7; padding: 10px; border-radius: 6px; text-align: center; border: 1px solid #f59e0b;">
                                            <div style="font-size: 10px; color: #92400e; text-transform: uppercase; font-weight: 600;">Missing</div>
                                            <div style="font-size: 20px; font-weight: bold; color: #f59e0b; margin-top: 5px;">${result.columns.missing_in_target || 0}</div>
                                        </div>
                                        <div style="background: #dbeafe; padding: 10px; border-radius: 6px; text-align: center; border: 1px solid #1e3a8a;">
                                            <div style="font-size: 10px; color: #1e40af; text-transform: uppercase; font-weight: 600;">Extra</div>
                                            <div style="font-size: 20px; font-weight: bold; color: #1e3a8a; margin-top: 5px;">${result.columns.extra_in_target || 0}</div>
                                        </div>
                                    </div>

                                    ${result.columns.validations && result.columns.validations.length > 0 ? `
                                        <div style="margin-top: 20px;">
                                            <h4>Detailed Column Comparison</h4>
                                            <table style="font-size: 10px;">
                                                <thead>
                                                    <tr>
                                                        <th style="background: #1e3a8a;">Source Column</th>
                                                        <th style="background: #1e3a8a;">Target Column</th>
                                                        <th style="background: #1e3a8a;">Source Type</th>
                                                        <th style="background: #1e3a8a;">Target Type</th>
                                                        <th style="background: #1e3a8a;">NULL Δ</th>
                                                        <th style="background: #1e3a8a;">Range</th>
                                                        <th style="background: #1e3a8a;">Mean</th>
                                                        <th style="background: #1e3a8a;">Median</th>
                                                        <th style="background: #1e3a8a;">Std Dev</th>
                                                        <th style="background: #1e3a8a;">Status</th>
                                                        <th style="background: #1e3a8a;">Match Score</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    ${result.columns.validations.map(validation => {
                                                        const isMatched = validation.match_status === 'exact_match' || validation.match_status === 'partial_match';
                                                        const nullDiff = Math.abs((validation.source_null_count || 0) - (validation.target_null_count || 0));
                                                        return `
                                                            <tr style="${!isMatched ? 'background: #fee2e2;' : ''}">
                                                                <td style="font-weight: 600;">${validation.source_column || '-'}</td>
                                                                <td style="font-weight: 600;">${validation.target_column || '-'}</td>
                                                                <td><code style="background: #f3f4f6; padding: 2px 6px; border-radius: 3px; font-size: 9px;">${validation.source_type || '-'}</code></td>
                                                                <td><code style="background: #f3f4f6; padding: 2px 6px; border-radius: 3px; font-size: 9px;">${validation.target_type || '-'}</code></td>
                                                                <td style="text-align: center;">
                                                                    ${nullDiff === 0 
                                                                        ? '<span style="color: #10b981; font-weight: bold;">✓</span>' 
                                                                        : `<span style="color: #ef4444; font-weight: bold;">Δ ${nullDiff}</span>`
                                                                    }
                                                                </td>
                                                                <td style="text-align: center;">
                                                                    ${(validation.source_min !== undefined && validation.source_max !== undefined) 
                                                                        ? `<span style="color: #1e3a8a; font-weight: bold;">S:</span> ${validation.source_min} - ${validation.source_max}` 
                                                                        : (validation.target_min !== undefined && validation.target_max !== undefined)
                                                                            ? `<span style="color: #10b981; font-weight: bold;">T:</span> ${validation.target_min} - ${validation.target_max}`
                                                                            : '-'}
                                                                </td>
                                                                <td style="text-align: center;">
                                                                    ${validation.source_mean !== undefined 
                                                                        ? `<span style="color: #1e3a8a; font-weight: bold;">S:</span> ${validation.source_mean}` 
                                                                        : validation.target_mean !== undefined 
                                                                            ? `<span style="color: #10b981; font-weight: bold;">T:</span> ${validation.target_mean}`
                                                                            : '-'}
                                                                </td>
                                                                <td style="text-align: center;">
                                                                    ${validation.source_median !== undefined 
                                                                        ? `<span style="color: #1e3a8a; font-weight: bold;">S:</span> ${validation.source_median}` 
                                                                        : validation.target_median !== undefined 
                                                                            ? `<span style="color: #10b981; font-weight: bold;">T:</span> ${validation.target_median}`
                                                                            : '-'}
                                                                </td>
                                                                <td style="text-align: center;">
                                                                    ${validation.source_stddev !== undefined 
                                                                        ? `<span style="color: #1e3a8a; font-weight: bold;">S:</span> ${validation.source_stddev}` 
                                                                        : validation.target_stddev !== undefined 
                                                                            ? `<span style="color: #10b981; font-weight: bold;">T:</span> ${validation.target_stddev}`
                                                                            : '-'}
                                                                </td>
                                                                <td>
                                                                    <span style="padding: 3px 8px; border-radius: 10px; font-size: 9px; font-weight: 600; 
                                                                        ${isMatched 
                                                                            ? 'background: #d1fae5; color: #065f46;' 
                                                                            : 'background: #fee2e2; color: #991b1b;'
                                                                        }">
                                                                        ${validation.match_status || 'unknown'}
                                                                    </span>
                                                                </td>
                                                                <td style="text-align: center; font-weight: bold; 
                                                                    ${(validation.match_score || 0) >= 0.8 
                                                                        ? 'color: #10b981;' 
                                                                        : (validation.match_score || 0) >= 0.5 
                                                                            ? 'color: #f59e0b;' 
                                                                            : 'color: #ef4444;'
                                                                    }">
                                                                    ${validation.match_score ? (validation.match_score * 100).toFixed(0) + '%' : '-'}
                                                                </td>
                                                            </tr>
                                                        `;
                                                    }).join('')}
                                                </tbody>
                                            </table>
                                        </div>
                                    ` : ''}
                                </div>
                            ` : ''}

                            ${result.sampleData ? `
                                <div class="section">
                                    <h3>Sample Data</h3>
                                    <div style="margin-bottom: 20px;">
                                        ${generateSampleDataTable(result.sampleData, true)}
                                    </div>
                                    <div>
                                        ${generateSampleDataTable(result.sampleData, false)}
                                    </div>
                                </div>
                            ` : '<div class="section"><h3>Sample Data</h3><p class="text-muted">No sample data available</p></div>'}
                        </div>
                    `).join('')}

                    <div class="timestamp">
                        <strong>Report Generated:</strong> ${new Date().toLocaleString()}<br>
                        <small>Pipeline Validator Agent - Complete Validation Report</small>
                    </div>
                </body>
            </html>
        `);
        
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
        }, 500);
    };

    if (validationLoading && multiTableResults.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-900 mb-4"></div>
                <p className="text-gray-600 text-lg">Starting validation for {selectedTablePairs.length} table pair(s)...</p>
                <p className="text-gray-500 text-sm mt-2">Results will appear as they complete</p>
            </div>
        );
    }

    // Calculate overall statistics
    const stats = multiTableResults.reduce((acc, result) => {
        if (result.rowCount) {
            acc.rowMatches += result.rowCount.match ? 1 : 0;
            acc.rowMismatches += result.rowCount.match ? 0 : 1;
        }
        if (result.columns) {
            acc.totalMatched += result.columns.matched_columns || 0;
            acc.totalMismatched += result.columns.mismatched_columns || 0;
            acc.totalMissing += result.columns.missing_in_target || 0;
        }
        return acc;
    }, { rowMatches: 0, rowMismatches: 0, totalMatched: 0, totalMismatched: 0, totalMissing: 0 });

    return (
        <div className="p-4 space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                    Validation Results
                </h2>
                <p className="text-sm text-gray-600">
                    Validated {multiTableResults.length} table pair(s) between {selectedSource?.name} and {selectedTarget?.name}
                    {validationLoading && (
                        <span className="ml-2 inline-flex items-center gap-1 text-blue-900">
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-900"></div>
                            <span className="font-medium">Validating remaining pairs...</span>
                        </span>
                    )}
                </p>
            </motion.div>

            {/* Overall Summary */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6"
            >
                <div className="p-3 bg-white border rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">Total Validated</div>
                    <div className="text-2xl font-bold text-gray-900">{multiTableResults.length}</div>
                </div>
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="text-xs text-green-700 mb-1">Row Matches</div>
                    <div className="text-2xl font-bold text-green-600">{stats.rowMatches}</div>
                </div>
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="text-xs text-red-700 mb-1">Row Mismatches</div>
                    <div className="text-2xl font-bold text-red-600">{stats.rowMismatches}</div>
                </div>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="text-xs text-blue-950 mb-1">Columns Matched</div>
                    <div className="text-2xl font-bold text-blue-900">{stats.totalMatched}</div>
                </div>
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="text-xs text-yellow-700 mb-1">Missing/Mismatch</div>
                    <div className="text-2xl font-bold text-yellow-600">{stats.totalMismatched + stats.totalMissing}</div>
                </div>
            </motion.div>

            {/* Detailed Results for Each Table */}
            <div className="space-y-3">
                {multiTableResults.map((result, index) => {
                    const isExpanded = expandedTables[index];
                    const hasError = result.error;
                    const rowMatch = result.rowCount?.match;
                    const colIssues = (result.columns?.mismatched_columns || 0) + (result.columns?.missing_in_target || 0);
                    
                    console.log(`Result ${index} sampleData:`, result.sampleData);
                    console.log(`Result ${index} has sampleData:`, !!result.sampleData);

                    return (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="border rounded-lg bg-white overflow-hidden"
                        >
                            {/* Table Header - Collapsible */}
                            <div
                                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() => toggleTableExpansion(index)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 flex-1">
                                        {isExpanded ? (
                                            <FiChevronDown className="w-5 h-5 text-gray-400" />
                                        ) : (
                                            <FiChevronRight className="w-5 h-5 text-gray-400" />
                                        )}
                                        <FiDatabase className="w-5 h-5 text-blue-900" />
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-gray-900">
                                                    {result.tablePair.source}
                                                </span>
                                                <span className="text-gray-400">→</span>
                                                <span className="font-semibold text-gray-900">
                                                    {result.tablePair.target}
                                                </span>
                                            </div>
                                            {result.tablePair.match_type && (
                                                <Badge variant="outline" className="text-xs mt-1">
                                                    {result.tablePair.match_type}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {/* Status Icons */}
                                    <div className="flex items-center gap-3">
                                        {hasError ? (
                                            <div className="flex items-center gap-1 text-red-600">
                                                <FiXCircle className="w-5 h-5" />
                                                <span className="text-sm font-medium">Error</span>
                                            </div>
                                        ) : (
                                            <>
                                                {/* Row Count Status */}
                                                {rowMatch ? (
                                                    <div className="flex items-center gap-1 text-green-600">
                                                        <FiCheckCircle className="w-4 h-4" />
                                                        <span className="text-xs">Rows Match</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1 text-red-600">
                                                        <FiXCircle className="w-4 h-4" />
                                                        <span className="text-xs">Rows Mismatch</span>
                                                    </div>
                                                )}
                                                
                                                {/* Column Status */}
                                                {colIssues > 0 ? (
                                                    <div className="flex items-center gap-1 text-yellow-600">
                                                        <FiAlertTriangle className="w-4 h-4" />
                                                        <span className="text-xs">{colIssues} col issues</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1 text-green-600">
                                                        <FiCheckCircle className="w-4 h-4" />
                                                        <span className="text-xs">All cols OK</span>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Expanded Details */}
                            <AnimatePresence>
                                {isExpanded && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="border-t"
                                    >
                                        <div className="p-4 bg-gray-50 space-y-4">
                                            {hasError ? (
                                                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                                                    <strong>Error:</strong> {result.error}
                                                </div>
                                            ) : (
                                                <>
                                                    {/* Row Count Details */}
                                                    {result.rowCount && (
                                                        <div>
                                                            <h4 className="text-sm font-semibold text-gray-900 mb-2">Row Count</h4>
                                                            <div className="grid grid-cols-3 gap-3">
                                                                <div className="p-3 bg-white border rounded">
                                                                    <div className="text-xs text-gray-500">Source</div>
                                                                    <div className="text-lg font-bold text-blue-900">
                                                                        {result.rowCount.source_count.toLocaleString()}
                                                                    </div>
                                                                </div>
                                                                <div className="p-3 bg-white border rounded">
                                                                    <div className="text-xs text-gray-500">Target</div>
                                                                    <div className="text-lg font-bold text-green-600">
                                                                        {result.rowCount.target_count.toLocaleString()}
                                                                    </div>
                                                                </div>
                                                                <div className={cn(
                                                                    "p-3 border rounded flex items-center justify-center",
                                                                    result.rowCount.match ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
                                                                )}>
                                                                    {result.rowCount.match ? (
                                                                        <div className="text-center">
                                                                            <FiCheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
                                                                            <div className="text-xs font-semibold text-green-700">Match</div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="text-center">
                                                                            <FiXCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />
                                                                            <div className="text-xs font-semibold text-red-700">Mismatch</div>
                                                                            <div className="text-xs text-red-600">
                                                                                Diff: {Math.abs(result.rowCount.source_count - result.rowCount.target_count).toLocaleString()}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Column Details */}
                                                    {result.columns && (
                                                        <div>
                                                            <h4 className="text-sm font-semibold text-gray-900 mb-2">Column Validation Details</h4>
                                                            
                                                            {/* Summary Stats */}
                                                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                                                                <div className="text-center p-3 border rounded-lg">
                                                                    <div className="text-sm text-gray-500">Total</div>
                                                                    <div className="text-xl font-bold">{result.columns.total_columns}</div>
                                                                </div>
                                                                <div className="text-center p-3 border rounded-lg bg-green-50">
                                                                    <div className="text-sm text-green-700">Matched</div>
                                                                    <div className="text-xl font-bold text-green-600">{result.columns.matched_columns}</div>
                                                                </div>
                                                                <div className="text-center p-3 border rounded-lg bg-red-50">
                                                                    <div className="text-sm text-red-700">Mismatched</div>
                                                                    <div className="text-xl font-bold text-red-600">{result.columns.mismatched_columns}</div>
                                                                </div>
                                                                <div className="text-center p-3 border rounded-lg bg-yellow-50">
                                                                    <div className="text-sm text-yellow-700">Missing</div>
                                                                    <div className="text-xl font-bold text-yellow-600">{result.columns.missing_in_target}</div>
                                                                </div>
                                                                <div className="text-center p-3 border rounded-lg bg-blue-50">
                                                                    <div className="text-sm text-blue-950">Extra</div>
                                                                    <div className="text-xl font-bold text-blue-900">{result.columns.extra_in_target || 0}</div>
                                                                </div>
                                                            </div>

                                                            {/* Detailed Column Comparison Table */}
                                                            {result.columns.validations && result.columns.validations.length > 0 && (
                                                                <div className="border rounded-lg overflow-hidden">
                                                                    <div className="overflow-x-auto">
                                                                        <div className="max-h-[600px] overflow-y-auto">
                                                                            <TooltipProvider>
                                                                                <Table>
                                                                                    <TableHeader className="sticky top-0 bg-gray-100 z-10 border-b-2 border-gray-300">
                                                                                        <TableRow className="hover:bg-gray-100">
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 min-w-[140px]">
                                                                                                Source Column
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 min-w-[140px]">
                                                                                                Target Column
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 min-w-[150px]">
                                                                                                Source Type
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 min-w-[150px]">
                                                                                                Target Type
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 text-center min-w-[100px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center justify-center gap-1 cursor-help">
                                                                                                            NULL Δ
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">NULL Count Difference (Δ)</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                Compares the number of NULL (empty/missing) values between source and target columns.
                                                                                                            </p>
                                                                                                            <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                                                                                                                <p><strong className="text-green-600">✓ Match:</strong> Both columns have the same number of NULL values</p>
                                                                                                                <p><strong className="text-red-600">Δ X:</strong> Shows the difference in NULL counts</p>
                                                                                                            </div>
                                                                                                            <p className="text-xs text-gray-500 italic">
                                                                                                                Example: If source has 5 NULLs and target has 8 NULLs, it shows "Δ 3"
                                                                                                            </p>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 text-center min-w-[100px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center justify-center gap-1 cursor-help">
                                                                                                            Distinct Δ
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">Distinct Values Difference (Δ)</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                Compares the number of unique (distinct) values between source and target columns.
                                                                                                            </p>
                                                                                                            <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                                                                                                                <p><strong className="text-green-600">✓ Match:</strong> Both columns have the same number of unique values</p>
                                                                                                                <p><strong className="text-orange-600">Δ X:</strong> Shows the difference in distinct counts</p>
                                                                                                            </div>
                                                                                                            <p className="text-xs text-gray-500 italic">
                                                                                                                Example: If source has 100 unique values and target has 95, it shows "Δ 5"
                                                                                                            </p>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 min-w-[150px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center justify-center gap-1 cursor-help">
                                                                                                            Range
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">Data Range (Min - Max)</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                Shows the minimum and maximum values found in the column.
                                                                                                            </p>
                                                                                                            <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                                                                                                                <p><strong>Examples:</strong></p>
                                                                                                                <p>• Numeric: "1 - 1000"</p>
                                                                                                                <p>• Date: "2024-01-01 - 2024-12-31"</p>
                                                                                                                <p>• Text: "A - Z" (alphabetical)</p>
                                                                                                                <p className="mt-2"><strong className="text-blue-900">S:</strong> Source data | <strong className="text-green-600">T:</strong> Target data</p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 text-center min-w-[100px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center justify-center gap-1 cursor-help">
                                                                                                            Mean
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">Mean (Average)</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                The arithmetic mean (average) value of the numeric column.
                                                                                                            </p>
                                                                                                            <div className="text-xs bg-gray-50 p-2 rounded">
                                                                                                                <p><strong>Note:</strong> Only calculated for numeric columns.</p>
                                                                                                                <p><strong className="text-blue-900">S:</strong> Source data | <strong className="text-green-600">T:</strong> Target data</p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 text-center min-w-[100px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center justify-center gap-1 cursor-help">
                                                                                                            Median
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">Median (Middle Value)</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                The middle value when all values are sorted. Less affected by outliers than mean.
                                                                                                            </p>
                                                                                                            <div className="text-xs bg-gray-50 p-2 rounded">
                                                                                                                <p><strong>Note:</strong> Only calculated for numeric columns.</p>
                                                                                                                <p><strong className="text-blue-900">S:</strong> Source data | <strong className="text-green-600">T:</strong> Target data</p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 text-center min-w-[100px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center justify-center gap-1 cursor-help">
                                                                                                            Std Dev
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">Standard Deviation</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                Measures how spread out the values are from the mean. Lower values indicate data is clustered closer to mean.
                                                                                                            </p>
                                                                                                            <div className="text-xs bg-gray-50 p-2 rounded">
                                                                                                                <p><strong>Note:</strong> Only calculated for numeric columns.</p>
                                                                                                                <p><strong className="text-blue-900">S:</strong> Source data | <strong className="text-green-600">T:</strong> Target data</p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 text-center min-w-[120px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center justify-center gap-1 cursor-help">
                                                                                                            LLM Match
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">AI Column Matching Confidence</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                Shows how confident our AI is that it correctly matched the source column to the target column by analyzing:
                                                                                                                <strong> Column Names, Data Types, AND Actual Data Content</strong>
                                                                                                            </p>
                                                                                                            <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                                                                                                                <p><strong>Match Types:</strong></p>
                                                                                                                <p>✓ <strong className="text-green-600">Exact:</strong> Identical names + types + data patterns</p>
                                                                                                                <p>🤖 <strong className="text-blue-900">Semantic:</strong> Different names, similar meaning + data</p>
                                                                                                                <p>📊 <strong className="text-purple-600">Data Pattern:</strong> Similar data content detected</p>
                                                                                                                <p>🔤 <strong className="text-orange-600">Abbreviation:</strong> Name abbreviation match</p>
                                                                                                            </div>
                                                                                                            <div className="text-xs space-y-1 bg-blue-50 p-2 rounded mt-2">
                                                                                                                <p><strong>Confidence Calculation:</strong></p>
                                                                                                                <p>• Name Similarity: 40%</p>
                                                                                                                <p>• Data Type Match: 30%</p>
                                                                                                                <p>• Data Content Pattern: 30%</p>
                                                                                                            </div>
                                                                                                            <p className="text-xs text-gray-500 italic mt-2">
                                                                                                                This is COLUMN-level matching confidence based on actual data samples, not table-level!
                                                                                                            </p>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 text-center min-w-[120px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center justify-center gap-1 cursor-help">
                                                                                                            Status
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">Data Validation Status</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                Shows whether the actual data (types, null counts, distinct counts) matches between the mapped columns.
                                                                                                            </p>
                                                                                                            <div className="text-xs space-y-1 bg-gray-50 p-2 rounded">
                                                                                                                <p><strong>Status Types:</strong></p>
                                                                                                                <p><strong className="text-green-600">Match:</strong> All data characteristics match perfectly</p>
                                                                                                                <p><strong className="text-red-600">Mismatch:</strong> Data types or counts don't match</p>
                                                                                                                <p><strong className="text-yellow-600">Missing:</strong> Column exists in source but not in target</p>
                                                                                                                <p><strong className="text-blue-900">Extra:</strong> Column exists in target but not in source</p>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                            <TableHead className="font-bold text-gray-800 text-xs py-4 px-4 min-w-[250px]">
                                                                                                <Tooltip delayDuration={0}>
                                                                                                    <TooltipTrigger asChild>
                                                                                                        <div className="flex items-center gap-1 cursor-help">
                                                                                                            Details
                                                                                                            <FiInfo className="w-3.5 h-3.5 text-gray-500" />
                                                                                                        </div>
                                                                                                    </TooltipTrigger>
                                                                                                    <TooltipContent className="max-w-md p-3">
                                                                                                        <div className="space-y-2">
                                                                                                            <p className="text-xs font-bold text-gray-900">Mismatch Details</p>
                                                                                                            <p className="text-xs text-gray-700">
                                                                                                                Specific reasons why this column validation failed, including exact differences in NULL counts, distinct counts, value ranges, and statistical measures.
                                                                                                            </p>
                                                                                                        </div>
                                                                                                    </TooltipContent>
                                                                                                </Tooltip>
                                                                                            </TableHead>
                                                                                        </TableRow>
                                                                                    </TableHeader>
                                                                                    <TableBody>
                                                                                        {result.columns.validations.map((validation, vIdx) => {
                                                                                            const isMatch = validation.status === 'MATCHED';
                                                                                            const isMissing = validation.status === 'MISSING_IN_TARGET';
                                                                                            const isExtra = validation.status === 'EXTRA_IN_TARGET';
                                                                                            
                                                                                            return (
                                                                                                <TableRow
                                                                                                    key={vIdx}
                                                                                                    className={cn(
                                                                                                        "border-b hover:bg-gray-50 transition-colors",
                                                                                                        validation.status === 'MISMATCH' ? 'bg-red-50/30' :
                                                                                                        validation.status === 'MISSING_IN_TARGET' ? 'bg-yellow-50/30' :
                                                                                                        validation.status === 'EXTRA_IN_TARGET' ? 'bg-blue-50/30' :
                                                                                                        'bg-white'
                                                                                                    )}
                                                                                                >
                                                                                                    {/* Source Column */}
                                                                                                    <TableCell className="py-3 px-4 align-middle">
                                                                                                        <div className="font-semibold text-gray-900 text-sm">
                                                                                                            {validation.source_column || validation.column_name}
                                                                                                        </div>
                                                                                                    </TableCell>

                                                                                                    {/* Target Column */}
                                                                                                    <TableCell className="py-3 px-4 align-middle">
                                                                                                        <div className="font-semibold text-gray-900 text-sm">
                                                                                                            {validation.target_column || (validation.status === 'MISSING_IN_TARGET' ? '-' : validation.source_column)}
                                                                                                        </div>
                                                                                                    </TableCell>

                                                                                                    {/* Source Type */}
                                                                                                    <TableCell className="py-3 px-4 align-middle">
                                                                                                        <div className="flex items-center gap-2">
                                                                                                            <Badge variant="outline" className="text-xs font-semibold bg-blue-100 text-blue-950 border-blue-300 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                                                                                Source
                                                                                                            </Badge>
                                                                                                            <code className="text-xs font-mono bg-white px-2 py-1 rounded border border-gray-200 text-gray-800">
                                                                                                                {validation.source_type}
                                                                                                            </code>
                                                                                                        </div>
                                                                                                    </TableCell>

                                                                                                    {/* Target Type */}
                                                                                                    <TableCell className="py-3 px-4 align-middle">
                                                                                                        {validation.target_type ? (
                                                                                                            <div className="flex items-center gap-2">
                                                                                                                <Badge variant="outline" className="text-xs font-semibold bg-green-100 text-green-700 border-green-300 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                                                                                    Target
                                                                                                                </Badge>
                                                                                                                <code className="text-xs font-mono bg-white px-2 py-1 rounded border border-gray-200 text-gray-800">
                                                                                                                    {validation.target_type}
                                                                                                                </code>
                                                                                                            </div>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">N/A</span>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* NULL Difference */}
                                                                                                    <TableCell className="py-3 px-4 text-center align-middle">
                                                                                                        {validation.null_difference !== undefined ? (
                                                                                                            <span className={`text-sm font-semibold ${
                                                                                                                validation.null_match ? "text-green-600" : "text-red-600"
                                                                                                            }`}>
                                                                                                                {validation.null_match ? '✓ Match' : `Δ ${Math.abs(validation.null_difference)}`}
                                                                                                            </span>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">-</span>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* Distinct Difference */}
                                                                                                    <TableCell className="py-3 px-4 text-center align-middle">
                                                                                                        {validation.distinct_difference !== undefined ? (
                                                                                                            <span className={`text-sm font-semibold ${
                                                                                                                validation.distinct_match ? "text-green-600" : "text-orange-600"
                                                                                                            }`}>
                                                                                                                {validation.distinct_match ? '✓ Match' : `Δ ${Math.abs(validation.distinct_difference)}`}
                                                                                                            </span>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">-</span>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* Range */}
                                                                                                    <TableCell className="py-3 px-4 align-middle">
                                                                                                        {(validation.source_min !== undefined && validation.source_max !== undefined) ? (
                                                                                                            <div className="text-xs text-gray-700 font-medium">
                                                                                                                <span className="text-blue-900 font-semibold">S:</span> {validation.source_min} - {validation.source_max}
                                                                                                            </div>
                                                                                                        ) : (validation.target_min !== undefined && validation.target_max !== undefined) ? (
                                                                                                            <div className="text-xs text-gray-700 font-medium">
                                                                                                                <span className="text-green-600 font-semibold">T:</span> {validation.target_min} - {validation.target_max}
                                                                                                            </div>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">-</span>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* Mean */}
                                                                                                    <TableCell className="py-3 px-4 text-center align-middle">
                                                                                                        {validation.source_mean !== undefined ? (
                                                                                                            <div className="text-xs text-gray-700 font-medium">
                                                                                                                <span className="text-blue-900 font-semibold">S:</span> {validation.source_mean}
                                                                                                            </div>
                                                                                                        ) : validation.target_mean !== undefined ? (
                                                                                                            <div className="text-xs text-gray-700 font-medium">
                                                                                                                <span className="text-green-600 font-semibold">T:</span> {validation.target_mean}
                                                                                                            </div>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">-</span>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* Median */}
                                                                                                    <TableCell className="py-3 px-4 text-center align-middle">
                                                                                                        {validation.source_median !== undefined ? (
                                                                                                            <div className="text-xs text-gray-700 font-medium">
                                                                                                                <span className="text-blue-900 font-semibold">S:</span> {validation.source_median}
                                                                                                            </div>
                                                                                                        ) : validation.target_median !== undefined ? (
                                                                                                            <div className="text-xs text-gray-700 font-medium">
                                                                                                                <span className="text-green-600 font-semibold">T:</span> {validation.target_median}
                                                                                                            </div>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">-</span>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* Standard Deviation */}
                                                                                                    <TableCell className="py-3 px-4 text-center align-middle">
                                                                                                        {validation.source_stddev !== undefined ? (
                                                                                                            <div className="text-xs text-gray-700 font-medium">
                                                                                                                <span className="text-blue-900 font-semibold">S:</span> {validation.source_stddev}
                                                                                                            </div>
                                                                                                        ) : validation.target_stddev !== undefined ? (
                                                                                                            <div className="text-xs text-gray-700 font-medium">
                                                                                                                <span className="text-green-600 font-semibold">T:</span> {validation.target_stddev}
                                                                                                            </div>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">-</span>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* LLM Match */}
                                                                                                    <TableCell className="text-center py-3 px-4 align-middle">
                                                                                                        {validation.ai_match_confidence !== undefined && validation.ai_match_confidence > 0 ? (
                                                                                                            <Tooltip>
                                                                                                                <TooltipTrigger asChild>
                                                                                                                    <div className="flex flex-col items-center gap-1.5 cursor-help">
                                                                                                                        <Badge 
                                                                                                                            variant={validation.ai_match_type === 'exact' ? 'default' : 'secondary'} 
                                                                                                                            className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                                                                                                                validation.ai_match_type === 'exact' 
                                                                                                                                    ? 'bg-green-600 text-white border-green-700' 
                                                                                                                                    : validation.ai_match_type === 'semantic'
                                                                                                                                    ? 'bg-blue-100 text-blue-950 border-blue-300'
                                                                                                                                    : validation.ai_match_type === 'data_pattern'
                                                                                                                                    ? 'bg-purple-100 text-purple-700 border-purple-300'
                                                                                                                                    : 'bg-orange-100 text-orange-700 border-orange-300'
                                                                                                                            }`}
                                                                                                                        >
                                                                                                                            {validation.ai_match_type === 'exact' ? '✓ Exact' :
                                                                                                                             validation.ai_match_type === 'semantic' ? '🤖 Semantic' :
                                                                                                                             validation.ai_match_type === 'data_pattern' ? '📊 Data' :
                                                                                                                             validation.ai_match_type === 'abbreviation' ? '🔤 Abbr' :
                                                                                                                             'Match'}
                                                                                                                        </Badge>
                                                                                                                        <span className="text-sm font-bold text-gray-700">
                                                                                                                            {(validation.ai_match_confidence * 100).toFixed(1)}%
                                                                                                                        </span>
                                                                                                                    </div>
                                                                                                                </TooltipTrigger>
                                                                                                                <TooltipContent className="max-w-md">
                                                                                                                    <div className="space-y-2">
                                                                                                                        <p className="text-xs font-semibold text-gray-900">
                                                                                                                            {validation.ai_match_type === 'exact' && '✅ Exact Column Match'}
                                                                                                                            {validation.ai_match_type === 'semantic' && '🤖 AI Semantic Match'}
                                                                                                                            {validation.ai_match_type === 'data_pattern' && '📊 Data Pattern Match'}
                                                                                                                            {validation.ai_match_type === 'abbreviation' && '🔤 Abbreviation Match'}
                                                                                                                        </p>
                                                                                                                        <div className="text-xs text-gray-700 space-y-1">
                                                                                                                            <p><strong>Source:</strong> {validation.source_column}</p>
                                                                                                                            <p><strong>Target:</strong> {validation.target_column}</p>
                                                                                                                            <p><strong>Confidence:</strong> {(validation.ai_match_confidence * 100).toFixed(2)}%</p>
                                                                                                                        </div>
                                                                                                                        {validation.ai_match_reason && (
                                                                                                                            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded mt-2">
                                                                                                                                <strong>Reason:</strong> {validation.ai_match_reason}
                                                                                                                            </div>
                                                                                                                        )}
                                                                                                                        <p className="text-xs text-blue-900 italic mt-2">
                                                                                                                            💡 This is COLUMN-level confidence based on name, type, and actual data samples
                                                                                                                        </p>
                                                                                                                    </div>
                                                                                                                </TooltipContent>
                                                                                                            </Tooltip>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">-</span>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* Status */}
                                                                                                    <TableCell className="text-center py-3 px-4 align-middle">
                                                                                                        {validation.status === 'MATCHED' && (
                                                                                                            <Badge className="bg-green-100 text-green-800 border border-green-300 font-semibold px-3 py-1.5 rounded-full whitespace-nowrap">
                                                                                                                <FiCheckCircle className="w-3.5 h-3.5 mr-1 inline" />
                                                                                                                Match
                                                                                                            </Badge>
                                                                                                        )}
                                                                                                        {validation.status === 'MISMATCH' && (
                                                                                                            <Badge className="bg-red-100 text-red-800 border border-red-300 font-semibold px-3 py-1.5 rounded-full whitespace-nowrap">
                                                                                                                <FiXCircle className="w-3.5 h-3.5 mr-1 inline" />
                                                                                                                Mismatch
                                                                                                            </Badge>
                                                                                                        )}
                                                                                                        {validation.status === 'MISSING_IN_TARGET' && (
                                                                                                            <Badge className="bg-yellow-100 text-yellow-800 border border-yellow-300 font-semibold px-3 py-1.5 rounded-full whitespace-nowrap">
                                                                                                                <FiAlertTriangle className="w-3.5 h-3.5 mr-1 inline" />
                                                                                                                Missing
                                                                                                            </Badge>
                                                                                                        )}
                                                                                                        {validation.status === 'EXTRA_IN_TARGET' && (
                                                                                                            <Badge className="bg-blue-100 text-blue-800 border border-blue-300 font-semibold px-3 py-1.5 rounded-full whitespace-nowrap">
                                                                                                                Extra
                                                                                                            </Badge>
                                                                                                        )}
                                                                                                    </TableCell>

                                                                                                    {/* Details / Mismatch Reasons */}
                                                                                                    <TableCell className="py-3 px-4 align-middle">
                                                                                                        {validation.mismatch_reasons && validation.mismatch_reasons.length > 0 ? (
                                                                                                            <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                                                                                                                <ul className="list-disc list-inside space-y-1">
                                                                                                                    {validation.mismatch_reasons.map((reason, idx) => (
                                                                                                                        <li key={idx} className="text-xs text-gray-700">{reason}</li>
                                                                                                                    ))}
                                                                                                                </ul>
                                                                                                            </div>
                                                                                                        ) : validation.validation_summary ? (
                                                                                                            <div className="text-xs text-green-700 font-semibold flex items-center gap-1">
                                                                                                                <FiCheckCircle className="w-3.5 h-3.5" />
                                                                                                                {validation.validation_summary}
                                                                                                            </div>
                                                                                                        ) : (
                                                                                                            <span className="text-xs text-gray-400">-</span>
                                                                                                        )}
                                                                                                    </TableCell>
                                                                                                </TableRow>
                                                                                            );
                                                                                        })}
                                                                                    </TableBody>
                                                                                </Table>
                                                                            </TooltipProvider>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* Data Content Validation - NEW COMPREHENSIVE VALIDATION */}
                                                    {result.dataContent && (
                                                        <div className="mt-4">
                                                            {result.dataContent.error ? (
                                                                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                                                    <h4 className="text-sm font-semibold text-red-900 mb-2">
                                                                        ⚠️ Data Content Validation Failed
                                                                    </h4>
                                                                    <p className="text-xs text-red-700">{result.dataContent.error}</p>
                                                                </div>
                                                            ) : result.dataContent.overall_confidence === 0 ? (
                                                                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                                                    <h4 className="text-sm font-semibold text-yellow-900 mb-2">
                                                                        ⚠️ Data Content Validation: No Data Compared
                                                                    </h4>
                                                                    <p className="text-xs text-yellow-700">
                                                                        No columns could be compared. This might mean the tables have no comparable data types or the validation encountered an error.
                                                                    </p>
                                                                </div>
                                                            ) : (
                                                                <>
                                                            {/* Header with explanation */}
                                                            <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                                                                <div className="flex items-center justify-between mb-2">
                                                                    <h4 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                                                        📊 Data Content Validation
                                                                        <span className="text-xs font-normal text-gray-600 bg-white px-2 py-1 rounded">
                                                                            Real Data Comparison
                                                                        </span>
                                                                    </h4>
                                                                    <div className="flex items-center gap-2">
                                                                        <Badge className={cn(
                                                                            "text-sm px-3 py-1",
                                                                            result.dataContent.validation_passed 
                                                                                ? "bg-green-100 text-green-800 border-green-300" 
                                                                                : "bg-red-100 text-red-800 border-red-300"
                                                                        )}>
                                                                            {result.dataContent.validation_passed ? '✓ PASSED' : '✗ FAILED'}
                                                                        </Badge>
                                                                        <div className="px-3 py-1 bg-blue-100 border border-blue-300 rounded-md">
                                                                            <span className="text-xs font-semibold text-blue-900">
                                                                                Confidence: {result.dataContent.overall_confidence}%
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="text-xs text-gray-700 leading-relaxed">
                                                                    <p className="mb-2">
                                                                        <span className="font-semibold text-gray-900">Data Content Validation</span> - Compares actual data values between source and target tables.
                                                                    </p>
                                                                    <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs">
                                                                        <div className="font-semibold text-gray-800 mb-1">📊 Overall Confidence: {result.dataContent.overall_confidence}%</div>
                                                                        <div className="text-gray-600">
                                                                            This is the weighted average of all checks below. 
                                                                            {result.dataContent.overall_confidence >= 95 && (
                                                                                <span className="ml-1 text-green-600 font-medium">✅ Excellent - Data matches well!</span>
                                                                            )}
                                                                            {result.dataContent.overall_confidence >= 70 && result.dataContent.overall_confidence < 95 && (
                                                                                <span className="ml-1 text-yellow-600 font-medium">⚠️ Review recommended - Some differences detected.</span>
                                                                            )}
                                                                            {result.dataContent.overall_confidence < 70 && (
                                                                                <span className="ml-1 text-red-600 font-medium">❌ Action required - Significant data mismatches!</span>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Individual Validation Checks - Simplified */}
                                                            <div className="space-y-2 mb-3">
                                                                {/* Row Count Check */}
                                                                {result.dataContent.checks.row_count && result.dataContent.checks.row_count.success && (
                                                                    <div className={cn(
                                                                        "p-3 rounded-lg border-l-4",
                                                                        result.dataContent.checks.row_count.match 
                                                                            ? "bg-green-50 border-green-500" 
                                                                            : "bg-red-50 border-red-500"
                                                                    )}>
                                                                        <div className="flex items-center justify-between">
                                                                            <div>
                                                                                <div className="text-sm font-semibold text-gray-900">
                                                                                    {result.dataContent.checks.row_count.match ? "✅" : "❌"} Row Count
                                                                                </div>
                                                                                <div className="text-xs text-gray-600 mt-1">
                                                                                    Source: {result.dataContent.checks.row_count.source_count.toLocaleString()} rows | 
                                                                                    Target: {result.dataContent.checks.row_count.target_count.toLocaleString()} rows
                                                                                    {!result.dataContent.checks.row_count.match && (
                                                                                        <span className="ml-2 text-red-600 font-medium">
                                                                                            ({Math.abs(result.dataContent.checks.row_count.difference).toLocaleString()} row difference)
                                                                                        </span>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Numeric Aggregates Check */}
                                                                {result.dataContent.checks.aggregates && result.dataContent.checks.aggregates.status === 'completed' && (
                                                                    <div className={cn(
                                                                        "p-3 rounded-lg border-l-4",
                                                                        result.dataContent.checks.aggregates.aggregate_confidence >= 95 ? "bg-green-50 border-green-500" :
                                                                        result.dataContent.checks.aggregates.aggregate_confidence >= 70 ? "bg-yellow-50 border-yellow-500" :
                                                                        "bg-red-50 border-red-500"
                                                                    )}>
                                                                        <div className="flex items-center justify-between">
                                                                            <div className="flex-1">
                                                                                <div className="flex items-center gap-2">
                                                                                    <div className="text-sm font-semibold text-gray-900">
                                                                                        Numeric Aggregates (SUM, AVG, MIN, MAX)
                                                                                    </div>
                                                                                    <Badge variant="outline" className="text-xs">
                                                                                        {result.dataContent.checks.aggregates.aggregate_confidence}% match
                                                                                    </Badge>
                                                                                </div>
                                                                                <div className="text-xs text-gray-600 mt-1">
                                                                                    Compared {result.dataContent.checks.aggregates.columns_compared} numeric columns
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Error handling for aggregates */}
                                                                {result.dataContent.checks.aggregates && result.dataContent.checks.aggregates.status === 'error' && (
                                                                    <div className="p-3 rounded-lg border-l-4 bg-orange-50 border-orange-500">
                                                                        <div className="text-sm font-semibold text-gray-900">⚠️ Numeric Aggregates</div>
                                                                        <div className="text-xs text-gray-600 mt-1">
                                                                            Skipped due to error: {result.dataContent.checks.aggregates.error}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Statistical Check */}
                                                                {result.dataContent.checks.statistics && result.dataContent.checks.statistics.status === 'completed' && (
                                                                    <div className={cn(
                                                                        "p-3 rounded-lg border-l-4",
                                                                        result.dataContent.checks.statistics.statistical_confidence >= 95 ? "bg-green-50 border-green-500" :
                                                                        result.dataContent.checks.statistics.statistical_confidence >= 70 ? "bg-yellow-50 border-yellow-500" :
                                                                        "bg-red-50 border-red-500"
                                                                    )}>
                                                                        <div className="flex items-center justify-between">
                                                                            <div className="flex-1">
                                                                                <div className="flex items-center gap-2">
                                                                                    <div className="text-sm font-semibold text-gray-900">
                                                                                        Data Distribution (NULL & Distinct Counts)
                                                                                    </div>
                                                                                    <Badge variant="outline" className="text-xs">
                                                                                        {result.dataContent.checks.statistics.statistical_confidence}% match
                                                                                    </Badge>
                                                                                </div>
                                                                                <div className="text-xs text-gray-600 mt-1">
                                                                                    Analyzed {result.dataContent.checks.statistics.columns_compared} columns
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Hash Integrity Check (COMPREHENSIVE) */}
                                                                {result.dataContent.checks.hash_integrity && (
                                                                    <div className={cn(
                                                                        "p-3 rounded-lg border-l-4",
                                                                        result.dataContent.checks.hash_integrity.status === 'passed' ? "bg-green-50 border-green-500" : "bg-red-50 border-red-500"
                                                                    )}>
                                                                        <div className="flex items-center justify-between">
                                                                            <div>
                                                                                <div className="flex items-center gap-2">
                                                                                    <div className="text-sm font-semibold text-gray-900">
                                                                                        {result.dataContent.checks.hash_integrity.status === 'passed' ? "✅" : "❌"} 
                                                                                        Complete Data Integrity (Hash Validation)
                                                                                    </div>
                                                                                    <Badge variant="outline" className="text-xs bg-purple-100">
                                                                                        COMPREHENSIVE
                                                                                    </Badge>
                                                                                </div>
                                                                                <div className="text-xs text-gray-600 mt-1">
                                                                                    Validated {result.dataContent.checks.hash_integrity.total_rows_validated?.toLocaleString()} rows in {result.dataContent.checks.hash_integrity.total_batches} batches
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Detailed breakdown - MORE VISIBLE BUTTON */}
                                                            <details className="mt-4 border-2 border-blue-300 rounded-lg">
                                                                <summary className="cursor-pointer px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                                                                    <span className="text-sm font-semibold text-blue-950 flex items-center gap-2">
                                                                        <span className="text-lg">📋</span>
                                                                        View Detailed Validation Breakdown (Column-by-Column Analysis)
                                                                        <span className="ml-auto text-blue-900">▼</span>
                                                                    </span>
                                                                </summary>
                                                                <div className="mt-3 p-4 space-y-3 text-xs bg-white">
                                                                    {/* Aggregate Details */}
                                                                    {result.dataContent.checks.aggregates && result.dataContent.checks.aggregates.results && (
                                                                        <div className="bg-purple-50 border border-purple-200 rounded p-3">
                                                                            <h5 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                                                                                🔢 Aggregate Comparison (SUM, AVG, MIN, MAX)
                                                                                <span className="text-xs font-normal text-purple-700 bg-purple-100 px-2 py-1 rounded">
                                                                                    {result.dataContent.checks.aggregates.results.length} numeric columns
                                                                                </span>
                                                                            </h5>
                                                                            <div className="mb-3 p-2 bg-white rounded border border-purple-300 text-xs text-gray-700">
                                                                                <span className="font-semibold text-purple-900">📖 What this means:</span>
                                                                                <p className="mt-1 text-gray-600">
                                                                                    For numeric columns, we compare mathematical aggregates to ensure totals, averages, and ranges match exactly.
                                                                                    This catches issues like missing rows, duplicates, or value transformations.
                                                                                </p>
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                {result.dataContent.checks.aggregates.results.map((agg, idx) => (
                                                                                    <div key={idx} className={cn(
                                                                                        "bg-white p-3 rounded border-l-4",
                                                                                        agg.overall_match >= 95 ? "border-green-400" :
                                                                                        agg.overall_match >= 70 ? "border-yellow-400" :
                                                                                        "border-red-400"
                                                                                    )}>
                                                                                        <div className="flex items-center justify-between mb-2">
                                                                                            <div className="font-medium text-gray-800">
                                                                                                {agg.source_column} → {agg.target_column}
                                                                                            </div>
                                                                                            <div className={cn(
                                                                                                "text-sm font-bold px-2 py-1 rounded",
                                                                                                agg.overall_match >= 95 ? "bg-green-100 text-green-700" :
                                                                                                agg.overall_match >= 70 ? "bg-yellow-100 text-yellow-700" :
                                                                                                "bg-red-100 text-red-700"
                                                                                            )}>
                                                                                                {agg.overall_match.toFixed(1)}% match
                                                                                            </div>
                                                                                        </div>
                                                                                        <div className="grid grid-cols-4 gap-2 text-xs">
                                                                                            <div className="p-2 bg-gray-50 rounded">
                                                                                                <div className="text-gray-600 mb-1">SUM</div>
                                                                                                <div className={cn(
                                                                                                    "font-semibold",
                                                                                                    agg.sum_match >= 95 ? "text-green-600" : "text-red-600"
                                                                                                )}>
                                                                                                    {agg.sum_match}%
                                                                                                </div>
                                                                                                <div className="text-xs text-gray-500 mt-1">
                                                                                                    S: {agg.source_sum?.toFixed(2) || 'N/A'}<br/>
                                                                                                    T: {agg.target_sum?.toFixed(2) || 'N/A'}
                                                                                                </div>
                                                                                            </div>
                                                                                            <div className="p-2 bg-gray-50 rounded">
                                                                                                <div className="text-gray-600 mb-1">AVG</div>
                                                                                                <div className={cn(
                                                                                                    "font-semibold",
                                                                                                    agg.avg_match >= 95 ? "text-green-600" : "text-red-600"
                                                                                                )}>
                                                                                                    {agg.avg_match}%
                                                                                                </div>
                                                                                                <div className="text-xs text-gray-500 mt-1">
                                                                                                    S: {agg.source_avg?.toFixed(2) || 'N/A'}<br/>
                                                                                                    T: {agg.target_avg?.toFixed(2) || 'N/A'}
                                                                                                </div>
                                                                                            </div>
                                                                                            <div className="p-2 bg-gray-50 rounded">
                                                                                                <div className="text-gray-600 mb-1">MIN</div>
                                                                                                <div className={cn(
                                                                                                    "font-semibold",
                                                                                                    agg.min_match >= 95 ? "text-green-600" : "text-red-600"
                                                                                                )}>
                                                                                                    {agg.min_match}%
                                                                                                </div>
                                                                                                <div className="text-xs text-gray-500 mt-1">
                                                                                                    S: {agg.source_min?.toFixed(2) || 'N/A'}<br/>
                                                                                                    T: {agg.target_min?.toFixed(2) || 'N/A'}
                                                                                                </div>
                                                                                            </div>
                                                                                            <div className="p-2 bg-gray-50 rounded">
                                                                                                <div className="text-gray-600 mb-1">MAX</div>
                                                                                                <div className={cn(
                                                                                                    "font-semibold",
                                                                                                    agg.max_match >= 95 ? "text-green-600" : "text-red-600"
                                                                                                )}>
                                                                                                    {agg.max_match}%
                                                                                                </div>
                                                                                                <div className="text-xs text-gray-500 mt-1">
                                                                                                    S: {agg.source_max?.toFixed(2) || 'N/A'}<br/>
                                                                                                    T: {agg.target_max?.toFixed(2) || 'N/A'}
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    )}

                                                                    {/* Statistical Details */}
                                                                    {result.dataContent.checks.statistics && result.dataContent.checks.statistics.results && (
                                                                        <div className="bg-indigo-50 border border-indigo-200 rounded p-3">
                                                                            <h5 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                                                                                📊 Statistical Comparison (NULL & Distinct Counts)
                                                                                <span className="text-xs font-normal text-indigo-700 bg-indigo-100 px-2 py-1 rounded">
                                                                                    {result.dataContent.checks.statistics.results.length} columns
                                                                                </span>
                                                                            </h5>
                                                                            <div className="mb-3 p-2 bg-white rounded border border-indigo-300 text-xs text-gray-700">
                                                                                <span className="font-semibold text-indigo-900">📖 How to read this:</span>
                                                                                <ul className="mt-1 ml-4 space-y-1 list-disc text-gray-600">
                                                                                    <li><strong>NULL Match:</strong> Compares how many empty/NULL values exist in each column</li>
                                                                                    <li><strong>Distinct Match:</strong> Compares how many unique values exist (e.g., 25 customers in source should match 25 in target)</li>
                                                                                    <li className="text-red-600"><strong>Low match %</strong> = Data loss or transformation issues!</li>
                                                                                </ul>
                                                                            </div>
                                                                            <div className="space-y-2">
                                                                                {result.dataContent.checks.statistics.results.map((stat, idx) => (
                                                                                    <div key={idx} className={cn(
                                                                                        "bg-white p-3 rounded border-l-4",
                                                                                        stat.overall_match >= 95 ? "border-green-400" :
                                                                                        stat.overall_match >= 70 ? "border-yellow-400" :
                                                                                        "border-red-400"
                                                                                    )}>
                                                                                        <div className="flex items-center justify-between mb-2">
                                                                                            <div className="font-medium text-gray-800">
                                                                                                {stat.source_column} → {stat.target_column}
                                                                                            </div>
                                                                                            <div className={cn(
                                                                                                "text-sm font-bold px-2 py-1 rounded",
                                                                                                stat.overall_match >= 95 ? "bg-green-100 text-green-700" :
                                                                                                stat.overall_match >= 70 ? "bg-yellow-100 text-yellow-700" :
                                                                                                "bg-red-100 text-red-700"
                                                                                            )}>
                                                                                                {stat.overall_match.toFixed(1)}%
                                                                                            </div>
                                                                                        </div>
                                                                                        <div className="grid grid-cols-2 gap-3 text-xs">
                                                                                            <div className="p-2 bg-gray-50 rounded">
                                                                                                <div className="flex items-center justify-between mb-1">
                                                                                                    <span className="text-gray-700 font-medium">NULL Match</span>
                                                                                                    <span className={cn(
                                                                                                        "font-semibold",
                                                                                                        stat.null_match >= 95 ? "text-green-600" : "text-red-600"
                                                                                                    )}>
                                                                                                        {stat.null_match}%
                                                                                                    </span>
                                                                                                </div>
                                                                                                <div className="text-gray-500">
                                                                                                    Source: <strong>{stat.source_null_count}</strong> nulls
                                                                                                </div>
                                                                                                <div className="text-gray-500">
                                                                                                    Target: <strong>{stat.target_null_count}</strong> nulls
                                                                                                </div>
                                                                                                {stat.null_match < 100 && (
                                                                                                    <div className="mt-1 text-xs text-red-600">
                                                                                                        ⚠️ NULL count mismatch
                                                                                                    </div>
                                                                                                )}
                                                                                            </div>
                                                                                            <div className="p-2 bg-gray-50 rounded">
                                                                                                <div className="flex items-center justify-between mb-1">
                                                                                                    <span className="text-gray-700 font-medium">Distinct Match</span>
                                                                                                    <span className={cn(
                                                                                                        "font-semibold",
                                                                                                        stat.distinct_match >= 95 ? "text-green-600" : "text-red-600"
                                                                                                    )}>
                                                                                                        {stat.distinct_match}%
                                                                                                    </span>
                                                                                                </div>
                                                                                                <div className="text-gray-500">
                                                                                                    Source: <strong>{stat.source_distinct_count}</strong> unique
                                                                                                </div>
                                                                                                <div className="text-gray-500">
                                                                                                    Target: <strong>{stat.target_distinct_count}</strong> unique
                                                                                                </div>
                                                                                                {stat.distinct_match < 100 && stat.source_distinct_count !== stat.target_distinct_count && (
                                                                                                    <div className="mt-1 text-xs text-red-600 font-medium">
                                                                                                        {stat.source_distinct_count > stat.target_distinct_count ? 
                                                                                                            `⚠️ Missing ${stat.source_distinct_count - stat.target_distinct_count} unique values` :
                                                                                                            `⚠️ ${stat.target_distinct_count - stat.source_distinct_count} extra unique values`
                                                                                                        }
                                                                                                    </div>
                                                                                                )}
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </details>

                                                            {/* Comprehensive explanation box */}
                                                            <div className="mt-3 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-300 rounded-lg">
                                                                <div className="flex items-start gap-3">
                                                                    <div className="text-2xl">💡</div>
                                                                    <div className="flex-1">
                                                                        <h5 className="font-bold text-blue-900 mb-2 text-sm">Understanding Your Results</h5>
                                                                        <div className="space-y-2 text-xs text-gray-700">
                                                                            <div className="flex items-start gap-2">
                                                                                <span className="text-green-600 font-bold">✓</span>
                                                                                <div>
                                                                                    <strong className="text-gray-900">95-100%:</strong> Excellent! Data matches perfectly or near-perfectly.
                                                                                </div>
                                                                            </div>
                                                                            <div className="flex items-start gap-2">
                                                                                <span className="text-yellow-600 font-bold">⚠</span>
                                                                                <div>
                                                                                    <strong className="text-gray-900">70-94%:</strong> Warning! Some data mismatches detected. Review the details above.
                                                                                </div>
                                                                            </div>
                                                                            <div className="flex items-start gap-2">
                                                                                <span className="text-red-600 font-bold">✗</span>
                                                                                <div>
                                                                                    <strong className="text-gray-900">Below 70%:</strong> Critical! Significant data quality issues. 
                                                                                    <span className="text-red-600 font-semibold ml-1">Immediate investigation required!</span>
                                                                                </div>
                                                                            </div>
                                                                            
                                                                            <div className="mt-3 pt-3 border-t border-blue-200">
                                                                                <strong className="text-blue-900">📊 Confidence Score Calculation:</strong>
                                                                                <p className="mt-1 text-gray-600">
                                                                                    The overall confidence is the <strong>average</strong> of all validation checks above. 
                                                                                    Each check compares specific aspects of your data:
                                                                                </p>
                                                                                <ul className="mt-2 ml-4 space-y-1 list-disc text-gray-600">
                                                                                    <li><strong>Aggregates:</strong> Mathematical totals (SUM, AVG, MIN, MAX) for numbers</li>
                                                                                    <li><strong>Statistics:</strong> Data patterns (NULL counts, unique value counts)</li>
                                                                                    <li><strong>Hash/Row:</strong> Row-level data integrity (if enabled)</li>
                                                                                </ul>
                                                                            </div>

                                                                            {result.dataContent.overall_confidence < 95 && (
                                                                                <div className="mt-3 p-3 bg-red-50 border border-red-300 rounded">
                                                                                    <strong className="text-red-900">🔍 What to check next:</strong>
                                                                                    <ul className="mt-1 ml-4 space-y-1 list-disc text-red-700">
                                                                                        <li>Verify your ETL/data pipeline completed successfully</li>
                                                                                        <li>Check if target table has all source data loaded</li>
                                                                                        <li>Look for data transformations that changed values</li>
                                                                                        <li>Investigate columns with low match percentages in the breakdown above</li>
                                                                                    </ul>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                                </>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* NEW: Data Type-Based Validation */}
                                                    {result.dataTypeValidation && !result.dataTypeValidation.error && (
                                                        <div className="mt-6 space-y-4">
                                                            <div className="mb-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                                                                <h4 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-2">
                                                                    📊 Column-Wise Validation by Data Type
                                                                    <span className="text-xs font-normal text-gray-600 bg-white px-2 py-1 rounded">
                                                                        Type-Specific Metrics
                                                                    </span>
                                                                </h4>
                                                                <p className="text-xs text-gray-700">
                                                                    Columns grouped by data type with specialized validation metrics for each type.
                                                                </p>
                                                            </div>

                                                            {/* STRING COLUMNS */}
                                                            {result.dataTypeValidation.string_columns && result.dataTypeValidation.string_columns.length > 0 && (
                                                                <div className="bg-white border-2 border-blue-300 rounded-lg overflow-hidden">
                                                                    <div className="bg-blue-100 px-4 py-3 border-b border-blue-300">
                                                                        <h5 className="font-bold text-blue-900 flex items-center gap-2">
                                                                            📝 DATA VALIDATION OF STRING COLUMNS
                                                                            <Badge className="bg-blue-900 text-white">
                                                                                {result.dataTypeValidation.string_columns.length} columns
                                                                            </Badge>
                                                                        </h5>
                                                                    </div>
                                                                    <div className="overflow-x-auto">
                                                                        <Table>
                                                                            <TableHeader className="bg-gray-50">
                                                                                <TableRow>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Column Name</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Text Count</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Text Distinct Count</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Target Text Count</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Target Text Distinct Count</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                                                                                </TableRow>
                                                                            </TableHeader>
                                                                            <TableBody>
                                                                                {result.dataTypeValidation.string_columns.map((col, idx) => (
                                                                                    <TableRow key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                                                        <TableCell className="font-medium">{col.source_column_name}</TableCell>
                                                                                        <TableCell>{col.source_text_count?.toLocaleString() || 0}</TableCell>
                                                                                        <TableCell>{col.source_text_distinct_count?.toLocaleString() || 0}</TableCell>
                                                                                        <TableCell>{col.target_text_count?.toLocaleString() || 0}</TableCell>
                                                                                        <TableCell>{col.target_text_distinct_count?.toLocaleString() || 0}</TableCell>
                                                                                        <TableCell>
                                                                                            {col.match ? (
                                                                                                <Badge className="bg-green-100 text-green-800">✓ Match</Badge>
                                                                                            ) : (
                                                                                                <Badge className="bg-red-100 text-red-800">✗ Mismatch</Badge>
                                                                                            )}
                                                                                        </TableCell>
                                                                                    </TableRow>
                                                                                ))}
                                                                            </TableBody>
                                                                        </Table>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* DATE COLUMNS */}
                                                            {result.dataTypeValidation.date_columns && result.dataTypeValidation.date_columns.length > 0 && (
                                                                <div className="bg-white border-2 border-green-300 rounded-lg overflow-hidden">
                                                                    <div className="bg-green-100 px-4 py-3 border-b border-green-300">
                                                                        <h5 className="font-bold text-green-900 flex items-center gap-2">
                                                                            📅 DATA VALIDATION OF DATE COLUMNS
                                                                            <Badge className="bg-green-600 text-white">
                                                                                {result.dataTypeValidation.date_columns.length} columns
                                                                            </Badge>
                                                                        </h5>
                                                                    </div>
                                                                    <div className="overflow-x-auto">
                                                                        <Table>
                                                                            <TableHeader className="bg-gray-50">
                                                                                <TableRow>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Column Name</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Table Date Min</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Table Date Max</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Target Table Date Min</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Target Table Date Max</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                                                                                </TableRow>
                                                                            </TableHeader>
                                                                            <TableBody>
                                                                                {result.dataTypeValidation.date_columns.map((col, idx) => (
                                                                                    <TableRow key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                                                        <TableCell className="font-medium">{col.source_column_name}</TableCell>
                                                                                        <TableCell>{col.source_table_date_min || 'N/A'}</TableCell>
                                                                                        <TableCell>{col.source_table_date_max || 'N/A'}</TableCell>
                                                                                        <TableCell>{col.target_table_date_min || 'N/A'}</TableCell>
                                                                                        <TableCell>{col.target_table_date_max || 'N/A'}</TableCell>
                                                                                        <TableCell>
                                                                                            {col.match ? (
                                                                                                <Badge className="bg-green-100 text-green-800">✓ Match</Badge>
                                                                                            ) : (
                                                                                                <Badge className="bg-red-100 text-red-800">✗ Mismatch</Badge>
                                                                                            )}
                                                                                        </TableCell>
                                                                                    </TableRow>
                                                                                ))}
                                                                            </TableBody>
                                                                        </Table>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* NUMERIC/INTEGER COLUMNS */}
                                                            {result.dataTypeValidation.numeric_columns && result.dataTypeValidation.numeric_columns.length > 0 && (
                                                                <div className="bg-white border-2 border-orange-300 rounded-lg overflow-hidden">
                                                                    <div className="bg-orange-100 px-4 py-3 border-b border-orange-300">
                                                                        <h5 className="font-bold text-orange-900 flex items-center gap-2">
                                                                            🔢 DATA VALIDATION OF INTEGER/NUMERIC COLUMNS
                                                                            <Badge className="bg-orange-600 text-white">
                                                                                {result.dataTypeValidation.numeric_columns.length} columns
                                                                            </Badge>
                                                                        </h5>
                                                                    </div>
                                                                    <div className="overflow-x-auto">
                                                                        <Table>
                                                                            <TableHeader className="bg-gray-50">
                                                                                <TableRow>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Column Name</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Table Min</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Source Table Max</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Target Table Min</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Target Table Max</TableHead>
                                                                                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                                                                                </TableRow>
                                                                            </TableHeader>
                                                                            <TableBody>
                                                                                {result.dataTypeValidation.numeric_columns.map((col, idx) => (
                                                                                    <TableRow key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                                                        <TableCell className="font-medium">{col.source_column_name}</TableCell>
                                                                                        <TableCell>{col.source_table_min !== null ? col.source_table_min.toLocaleString() : 'N/A'}</TableCell>
                                                                                        <TableCell>{col.source_table_max !== null ? col.source_table_max.toLocaleString() : 'N/A'}</TableCell>
                                                                                        <TableCell>{col.target_table_min !== null ? col.target_table_min.toLocaleString() : 'N/A'}</TableCell>
                                                                                        <TableCell>{col.target_table_max !== null ? col.target_table_max.toLocaleString() : 'N/A'}</TableCell>
                                                                                        <TableCell>
                                                                                            {col.match ? (
                                                                                                <Badge className="bg-green-100 text-green-800">✓ Match</Badge>
                                                                                            ) : (
                                                                                                <Badge className="bg-red-100 text-red-800">✗ Mismatch</Badge>
                                                                                            )}
                                                                                        </TableCell>
                                                                                    </TableRow>
                                                                                ))}
                                                                            </TableBody>
                                                                        </Table>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* Sample Data - With Toggle Button */}
                                                    <div className="mt-4">
                                                        <div className="flex items-center justify-end mb-2">
                                                            <div className="flex items-center gap-2">
                                                                <Button
                                                                    size="sm"
                                                                    onClick={async () => {
                                                                        const currentState = expandedSampleData[index] || false;
                                                                        
                                                                        if (!currentState && !result.sampleData) {
                                                                            // Fetch sample data if not already loaded
                                                                            await fetchSampleData(index);
                                                                        }
                                                                        
                                                                        setExpandedSampleData(prev => ({
                                                                            ...prev,
                                                                            [index]: !currentState
                                                                        }));
                                                                    }}
                                                                    disabled={loadingSampleData[index]}
                                                                    className="h-8 text-xs bg-blue-900 hover:bg-blue-950 text-white"
                                                                >
                                                                    {loadingSampleData[index] ? (
                                                                        <>
                                                                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1"></div>
                                                                            Loading...
                                                                        </>
                                                                    ) : expandedSampleData[index] ? (
                                                                        <>
                                                                            <FiChevronDown className="w-3 h-3 mr-1" />
                                                                            Hide Sample Data
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <FiChevronRight className="w-3 h-3 mr-1" />
                                                                            View Sample Data
                                                                        </>
                                                                    )}
                                                                </Button>
                                                                
                                                                {/* Download Individual PDF Button */}
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() => handleDownloadIndividualPDF(result, index)}
                                                                    className="h-8 text-xs bg-purple-600 hover:bg-purple-700 text-white"
                                                                >
                                                                    <FiDownload className="w-3 h-3 mr-1" />
                                                                    Download PDF
                                                                </Button>
                                                            </div>
                                                        </div>
                                                        
                                                        {result.sampleData && expandedSampleData[index] && (
                                                                <motion.div
                                                                    initial={{ opacity: 0, height: 0 }}
                                                                    animate={{ opacity: 1, height: 'auto' }}
                                                                    exit={{ opacity: 0, height: 0 }}
                                                                    transition={{ duration: 0.2 }}
                                                                >
                                                                    <div className="space-y-4">
                                                                {/* Source Sample Data */}
                                                                <div className="bg-white border rounded p-3">
                                                                    <div className="text-xs font-semibold text-blue-950 mb-2">
                                                                        Source: {result.tablePair.source}
                                                                    </div>
                                                                    <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                                                                        {result.sampleData.source_data && result.sampleData.source_data.rows && result.sampleData.source_data.rows.length > 0 ? (
                                                                            <table className="min-w-full divide-y divide-gray-200">
                                                                                <thead className="bg-blue-50 sticky top-0">
                                                                                    <tr>
                                                                                        {result.sampleData.source_data.columns.map((col, idx) => (
                                                                                            <th key={idx} className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-r">
                                                                                                {col}
                                                                                            </th>
                                                                                        ))}
                                                                                    </tr>
                                                                                </thead>
                                                                                <tbody className="bg-white divide-y divide-gray-200">
                                                                                    {result.sampleData.source_data.rows.map((row, rowIdx) => (
                                                                                        <tr key={rowIdx} className="hover:bg-gray-50">
                                                                                            {row.map((cell, cellIdx) => (
                                                                                                <td key={cellIdx} className="px-4 py-2 text-sm text-gray-900 border-r whitespace-nowrap">
                                                                                                    {cell === null ? <span className="text-gray-400 italic">NULL</span> : cell}
                                                                                                </td>
                                                                                            ))}
                                                                                        </tr>
                                                                                    ))}
                                                                                </tbody>
                                                                            </table>
                                                                        ) : (
                                                                            <div className="text-gray-500 text-center py-4">No data available</div>
                                                                        )}
                                                                        {result.sampleData.source_data && result.sampleData.source_data.row_count && (
                                                                            <p className="text-xs text-gray-500 mt-1">Showing {result.sampleData.source_data.row_count} rows</p>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                {/* Target Sample Data */}
                                                                <div className="bg-white border rounded p-3">
                                                                    <div className="text-xs font-semibold text-green-700 mb-2">
                                                                        Target: {result.tablePair.target}
                                                                    </div>
                                                                    <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                                                                        {result.sampleData.target_data && result.sampleData.target_data.rows && result.sampleData.target_data.rows.length > 0 ? (
                                                                            <table className="min-w-full divide-y divide-gray-200">
                                                                                <thead className="bg-green-50 sticky top-0">
                                                                                    <tr>
                                                                                        {result.sampleData.target_data.columns.map((col, idx) => (
                                                                                            <th key={idx} className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-r">
                                                                                                {col}
                                                                                            </th>
                                                                                        ))}
                                                                                    </tr>
                                                                                </thead>
                                                                                <tbody className="bg-white divide-y divide-gray-200">
                                                                                    {result.sampleData.target_data.rows.map((row, rowIdx) => (
                                                                                        <tr key={rowIdx} className="hover:bg-gray-50">
                                                                                            {row.map((cell, cellIdx) => (
                                                                                                <td key={cellIdx} className="px-4 py-2 text-sm text-gray-900 border-r whitespace-nowrap">
                                                                                                    {cell === null ? <span className="text-gray-400 italic">NULL</span> : cell}
                                                                                                </td>
                                                                                            ))}
                                                                                        </tr>
                                                                                    ))}
                                                                                </tbody>
                                                                            </table>
                                                                        ) : (
                                                                            <div className="text-gray-500 text-center py-4">No data available</div>
                                                                        )}
                                                                        {result.sampleData.target_data && result.sampleData.target_data.row_count && (
                                                                            <p className="text-xs text-gray-500 mt-1">Showing {result.sampleData.target_data.row_count} rows</p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                                </motion.div>
                                                            )}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    );
                })}
            </div>

            {/* Action Buttons at the bottom */}
            {multiTableResults.length > 1 && (
                <div className="flex justify-center items-center mt-6 p-4 bg-gray-50 rounded-lg border">
                    <Button
                        onClick={handleDownloadPDF}
                        className="bg-green-600 hover:bg-green-700 text-white"
                    >
                        <FiDownload className="w-4 h-4 mr-2" />
                        Download Complete Report (All {multiTableResults.length} Tables)
                    </Button>
                </div>
            )}
        </div>
    );
};

export default ValidationResults;
