"use client";

import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import {
  FiCheckCircle,
  FiXCircle,
  FiDatabase,
  FiArrowRight,
  FiChevronRight,
  FiChevronDown,
  FiDownload,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  setMultiTableResults,
  setValidationLoading,
  nextStep,
} from "@/store/slices/pipeline_validation/validationStepperSlice";
import axios from "axios";
import { API_URLs } from "@/lib/apis";
import protectedApiClient from "@/lib/protectedApiClient";

const BasicValidationResults = () => {
  const dispatch = useDispatch();
  const {
    selectedSource,
    selectedTarget,
    selectedTablePairs,
    multiTableResults,
    validationLoading,
    userColumnMappings,
  } = useSelector((state) => state.validationStepper);

  const [expandedTables, setExpandedTables] = useState({});
  const [expandedSampleData, setExpandedSampleData] = useState({});
  const [loadingSampleData, setLoadingSampleData] = useState({});

  useEffect(() => {
    if (selectedTablePairs.length > 0 && multiTableResults.length === 0) {
      runBasicValidation();
    }
  }, []);

  // Auto-expand first table when results are loaded
  useEffect(() => {
    if (
      multiTableResults.length > 0 &&
      Object.keys(expandedTables).length === 0
    ) {
      setExpandedTables({ 0: true });
    }
  }, [multiTableResults.length]);

  const runBasicValidation = async () => {
    dispatch(setValidationLoading(true));
    const results = [];

    try {
      for (let i = 0; i < selectedTablePairs.length; i++) {
        const pair = selectedTablePairs[i];
        try {
          const sourceTable = pair.source;
          const targetTable = pair.target;

          const tablePairKey = `${sourceTable}->${targetTable}`;
          const pairUserMappings = userColumnMappings[tablePairKey] || null;

          // 1. Validate row count (Basic, non-LLM)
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
          };

          const rowResponse =
            await protectedApiClient.pipelineValidation.validateRowCounts(
              API_URLs.validation_validate_row_count,
              rowCountPayload
            );

          // 2. Get data type-based validation (Basic, non-LLM)
          let dataTypeValidation = null;
          try {
            const colsDatatypePayload ={
                // user_id: 1,
                source_connection: selectedSource.name,
                target_connection: selectedTarget.name,
                source_table: sourceTable,
                target_table: targetTable,
                user_column_mappings: pairUserMappings,
              }
            // const dataTypeResponse = await axios.post(
            //   API_URLs.validation_validate_columns_by_datatype,
            //   {
            //     user_id: 1,
            //     source_connection: selectedSource.name,
            //     target_connection: selectedTarget.name,
            //     source_table: sourceTable,
            //     target_table: targetTable,
            //     user_column_mappings: pairUserMappings,
            //   }
            // );

            const dataTypeResponse = await protectedApiClient.pipelineValidation.validateColumnsByDataType(
                API_URLs.validation_validate_columns_by_datatype,
                colsDatatypePayload
            )
            dataTypeValidation = dataTypeResponse.data.success
              ? dataTypeResponse.data
              : null;
          } catch (dataTypeError) {
            console.error("❌ Data type validation failed:", dataTypeError);
            dataTypeValidation = { error: dataTypeError.message };
          }

          const newResult = {
            tablePair: pair,
            rowCount: rowResponse.data.success
              ? rowResponse.data.validation
              : null,
            dataTypeValidation: dataTypeValidation,
            error: null,
          };

          results.push(newResult);
          dispatch(setMultiTableResults([...results]));
        } catch (error) {
          const errorResult = {
            tablePair: pair,
            rowCount: null,
            dataTypeValidation: null,
            error: error.message,
          };
          results.push(errorResult);
          dispatch(setMultiTableResults([...results]));
        }
      }
    } catch (error) {
      console.error("Basic validation error:", error);
    } finally {
      dispatch(setValidationLoading(false));
    }
  };

  // Fetch sample data on demand
  const fetchSampleData = async (index) => {
    const result = multiTableResults[index];
    if (!result || result.sampleData || result.error) return;

    setLoadingSampleData((prev) => ({ ...prev, [index]: true }));

    try {
    //   const sampleResponse = await axios.post(
    //     API_URLs.validation_get_sample_data,
    //     {
    //       user_id: 1,
    //       source_connection: selectedSource.name,
    //       target_connection: selectedTarget.name,
    //       source_table: result.tablePair.source,
    //       target_table: result.tablePair.target,
    //       limit: 5,
    //     }
    //   );

      const sampleDataPayload ={
          source_connection: selectedSource.name,
          target_connection: selectedTarget.name,
          source_table: result.tablePair.source,
          target_table: result.tablePair.target,
          limit: 5,
        }

      const sampleResponse = await protectedApiClient.pipelineValidation.getSampleData(
            API_URLs.validation_get_sample_data,
            sampleDataPayload   
      )

      // Update the specific result with sample data
      const updatedResults = [...multiTableResults];
      updatedResults[index] = {
        ...updatedResults[index],
        sampleData: sampleResponse.data.success ? sampleResponse.data : null,
      };
      dispatch(setMultiTableResults(updatedResults));
    } catch (error) {
      console.error("Error fetching sample data:", error);
    } finally {
      setLoadingSampleData((prev) => ({ ...prev, [index]: false }));
    }
  };

  const handleDownloadIndividualPDF = (result, index) => {
    // Create PDF for individual table pair validation
    const printWindow = window.open("", "", "width=1400,height=900");

    const formatDate = (dateStr) => {
      if (!dateStr) return dateStr;
      return dateStr.replace(/\s00:00:00$/, "");
    };

    const generateSampleDataTable = (sampleData, isSource) => {
      const data = isSource ? sampleData.source_data : sampleData.target_data;
      const title = isSource ? "Source" : "Target";
      const tableName = isSource
        ? result.tablePair.source
        : result.tablePair.target;

      if (!data || !data.rows || data.rows.length === 0) {
        return `<div class="text-muted">No ${title.toLowerCase()} data available</div>`;
      }

      return `
                <div style="margin-bottom: 20px;">
                    <h4 style="color: ${
                      isSource ? "#1e3a8a" : "#10b981"
                    }; margin-bottom: 10px;">
                        ${title}: ${tableName}
                    </h4>
                    <table style="font-size: 10px;">
                        <thead>
                            <tr>
                                ${data.columns
                                  .map(
                                    (col) =>
                                      `<th style="background: ${
                                        isSource ? "#1e3a8a" : "#10b981"
                                      };">${col}</th>`
                                  )
                                  .join("")}
                            </tr>
                        </thead>
                        <tbody>
                            ${data.rows
                              .map(
                                (row) => `
                                <tr>
                                    ${row
                                      .map(
                                        (cell) =>
                                          `<td>${
                                            cell === null
                                              ? '<span class="null-value">NULL</span>'
                                              : formatDate(cell)
                                          }</td>`
                                      )
                                      .join("")}
                                </tr>
                            `
                              )
                              .join("")}
                        </tbody>
                    </table>
                    <p class="text-muted" style="margin-top: 5px;">Showing ${
                      data.row_count || data.rows.length
                    } rows</p>
                </div>
            `;
    };

    printWindow.document.write(`
            <html>
                <head>
                    <title>Basic Validation Report - ${
                      result.tablePair.source
                    } → ${result.tablePair.target}</title>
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
                            border-bottom: 2px solid #1e3a8a; 
                            padding-bottom: 8px; 
                            margin: 20px 0 15px 0; 
                            font-size: 18px;
                        }
                        h3 { 
                            color: #4b5563; 
                            margin: 15px 0 10px 0; 
                            font-size: 14px;
                        }
                        .section {
                            margin-bottom: 25px;
                            page-break-inside: avoid;
                        }
                        table {
                            width: 100%;
                            border-collapse: collapse;
                            margin: 10px 0;
                            font-size: 9px;
                            page-break-inside: auto;
                        }
                        table tr { page-break-inside: avoid; page-break-after: auto; }
                        th, td {
                            border: 1px solid #d1d5db;
                            padding: 6px 8px;
                            text-align: left;
                        }
                        th {
                            background-color: #1e3a8a;
                            color: white;
                            font-weight: 600;
                        }
                        tr:nth-child(even) {
                            background-color: #f9fafb;
                        }
                        .match { color: #10b981; font-weight: 600; }
                        .mismatch { color: #ef4444; font-weight: 600; }
                        .badge {
                            display: inline-block;
                            padding: 2px 8px;
                            border-radius: 4px;
                            font-size: 9px;
                            font-weight: 600;
                        }
                        .badge-success { background: #d1fae5; color: #065f46; }
                        .badge-error { background: #fee2e2; color: #991b1b; }
                        .badge-warning { background: #fef3c7; color: #92400e; }
                        .text-muted { color: #6b7280; font-size: 9px; }
                        .null-value { color: #ef4444; font-style: italic; }
                        .stat-card {
                            display: inline-block;
                            padding: 8px 12px;
                            margin: 5px;
                            border-radius: 6px;
                            border: 2px solid;
                        }
                        .stat-card-blue { border-color: #1e3a8a; background: #dbeafe; }
                        .stat-card-green { border-color: #10b981; background: #d1fae5; }
                        .stat-card-red { border-color: #ef4444; background: #fee2e2; }
                        .footer {
                            position: fixed;
                            bottom: 10px;
                            right: 10px;
                            font-size: 8px;
                            color: #9ca3af;
                        }
                    </style>
                </head>
                <body>
                    <h1>🔍 Basic Validation Report</h1>
                    <div class="section">
                        <p><strong>Source:</strong> ${
                          result.tablePair.source
                        }</p>
                        <p><strong>Target:</strong> ${
                          result.tablePair.target
                        }</p>
                        <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
                    </div>

                    ${
                      result.rowCount
                        ? `
                        <div class="section">
                            <h2>📊 Row Count Validation</h2>
                            <div>
                                <div class="stat-card stat-card-blue">
                                    <strong>Source Rows:</strong> ${result.rowCount.source_count.toLocaleString()}
                                </div>
                                <div class="stat-card stat-card-green">
                                    <strong>Target Rows:</strong> ${result.rowCount.target_count.toLocaleString()}
                                </div>
                                <div class="stat-card ${
                                  result.rowCount.match
                                    ? "stat-card-green"
                                    : "stat-card-red"
                                }">
                                    <strong>Status:</strong> ${
                                      result.rowCount.match
                                        ? "✅ Match"
                                        : "❌ Mismatch"
                                    }
                                    ${
                                      !result.rowCount.match
                                        ? ` (Diff: ${Math.abs(
                                            result.rowCount.source_count -
                                              result.rowCount.target_count
                                          ).toLocaleString()})`
                                        : ""
                                    }
                                </div>
                            </div>
                        </div>
                    `
                        : ""
                    }

                    ${
                      result.dataTypeValidation &&
                      !result.dataTypeValidation.error
                        ? `
                        <div class="section">
                            <h2>📝 Data Type Validation</h2>
                            
                            ${
                              result.dataTypeValidation.string_columns &&
                              result.dataTypeValidation.string_columns.length >
                                0
                                ? `
                                <h3>STRING COLUMNS</h3>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Source Column</th>
                                            <th>Target Column</th>
                                            <th>Source Type</th>
                                            <th>Target Type</th>
                                            <th>Source Max Length</th>
                                            <th>Target Max Length</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${result.dataTypeValidation.string_columns
                                          .map(
                                            (col) => `
                                            <tr>
                                                <td>${col.source_column}</td>
                                                <td>${col.target_column}</td>
                                                <td>${col.source_data_type}</td>
                                                <td>${col.target_data_type}</td>
                                                <td>${
                                                  col.source_max_length || "N/A"
                                                }</td>
                                                <td>${
                                                  col.target_max_length || "N/A"
                                                }</td>
                                                <td>${
                                                  col.match
                                                    ? '<span class="match">✅ Match</span>'
                                                    : '<span class="mismatch">❌ Mismatch</span>'
                                                }</td>
                                            </tr>
                                        `
                                          )
                                          .join("")}
                                    </tbody>
                                </table>
                            `
                                : ""
                            }

                            ${
                              result.dataTypeValidation.date_columns &&
                              result.dataTypeValidation.date_columns.length > 0
                                ? `
                                <h3>DATE COLUMNS</h3>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Source Column</th>
                                            <th>Target Column</th>
                                            <th>Source Type</th>
                                            <th>Target Type</th>
                                            <th>Source Min</th>
                                            <th>Source Max</th>
                                            <th>Target Min</th>
                                            <th>Target Max</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${result.dataTypeValidation.date_columns
                                          .map(
                                            (col) => `
                                            <tr>
                                                <td>${col.source_column}</td>
                                                <td>${col.target_column}</td>
                                                <td>${col.source_data_type}</td>
                                                <td>${col.target_data_type}</td>
                                                <td>${
                                                  formatDate(
                                                    col.source_min_value
                                                  ) || "N/A"
                                                }</td>
                                                <td>${
                                                  formatDate(
                                                    col.source_max_value
                                                  ) || "N/A"
                                                }</td>
                                                <td>${
                                                  formatDate(
                                                    col.target_min_value
                                                  ) || "N/A"
                                                }</td>
                                                <td>${
                                                  formatDate(
                                                    col.target_max_value
                                                  ) || "N/A"
                                                }</td>
                                                <td>${
                                                  col.match
                                                    ? '<span class="match">✅ Match</span>'
                                                    : '<span class="mismatch">❌ Mismatch</span>'
                                                }</td>
                                            </tr>
                                        `
                                          )
                                          .join("")}
                                    </tbody>
                                </table>
                            `
                                : ""
                            }

                            ${
                              result.dataTypeValidation.numeric_columns &&
                              result.dataTypeValidation.numeric_columns.length >
                                0
                                ? `
                                <h3>NUMERIC COLUMNS</h3>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Source Column</th>
                                            <th>Target Column</th>
                                            <th>Source Type</th>
                                            <th>Target Type</th>
                                            <th>Source Min</th>
                                            <th>Source Max</th>
                                            <th>Source Avg</th>
                                            <th>Source Sum</th>
                                            <th>Target Min</th>
                                            <th>Target Max</th>
                                            <th>Target Avg</th>
                                            <th>Target Sum</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${result.dataTypeValidation.numeric_columns
                                          .map(
                                            (col) => `
                                            <tr>
                                                <td>${col.source_column}</td>
                                                <td>${col.target_column}</td>
                                                <td>${col.source_data_type}</td>
                                                <td>${col.target_data_type}</td>
                                                <td>${
                                                  col.source_min_value !== null
                                                    ? col.source_min_value
                                                    : "N/A"
                                                }</td>
                                                <td>${
                                                  col.source_max_value !== null
                                                    ? col.source_max_value
                                                    : "N/A"
                                                }</td>
                                                <td>${
                                                  col.source_avg_value !== null
                                                    ? parseFloat(
                                                        col.source_avg_value
                                                      ).toFixed(2)
                                                    : "N/A"
                                                }</td>
                                                <td>${
                                                  col.source_sum_value !== null
                                                    ? parseFloat(
                                                        col.source_sum_value
                                                      ).toFixed(2)
                                                    : "N/A"
                                                }</td>
                                                <td>${
                                                  col.target_min_value !== null
                                                    ? col.target_min_value
                                                    : "N/A"
                                                }</td>
                                                <td>${
                                                  col.target_max_value !== null
                                                    ? col.target_max_value
                                                    : "N/A"
                                                }</td>
                                                <td>${
                                                  col.target_avg_value !== null
                                                    ? parseFloat(
                                                        col.target_avg_value
                                                      ).toFixed(2)
                                                    : "N/A"
                                                }</td>
                                                <td>${
                                                  col.target_sum_value !== null
                                                    ? parseFloat(
                                                        col.target_sum_value
                                                      ).toFixed(2)
                                                    : "N/A"
                                                }</td>
                                                <td>${
                                                  col.match
                                                    ? '<span class="match">✅ Match</span>'
                                                    : '<span class="mismatch">❌ Mismatch</span>'
                                                }</td>
                                            </tr>
                                        `
                                          )
                                          .join("")}
                                    </tbody>
                                </table>
                            `
                                : ""
                            }

                            ${
                              result.dataTypeValidation.extra_in_source &&
                              result.dataTypeValidation.extra_in_source.length >
                                0
                                ? `
                                <h3>⚠️ Extra Columns in Source</h3>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Column Name</th>
                                            <th>Data Type</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${result.dataTypeValidation.extra_in_source
                                          .map(
                                            (col) => `
                                            <tr>
                                                <td>${col.column}</td>
                                                <td>${col.data_type}</td>
                                                <td><span class="badge badge-warning">${col.status}</span></td>
                                            </tr>
                                        `
                                          )
                                          .join("")}
                                    </tbody>
                                </table>
                            `
                                : ""
                            }

                            ${
                              result.dataTypeValidation.extra_in_target &&
                              result.dataTypeValidation.extra_in_target.length >
                                0
                                ? `
                                <h3>⚠️ Extra Columns in Target</h3>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Column Name</th>
                                            <th>Data Type</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${result.dataTypeValidation.extra_in_target
                                          .map(
                                            (col) => `
                                            <tr>
                                                <td>${col.column}</td>
                                                <td>${col.data_type}</td>
                                                <td><span class="badge badge-warning">${col.status}</span></td>
                                            </tr>
                                        `
                                          )
                                          .join("")}
                                    </tbody>
                                </table>
                            `
                                : ""
                            }
                        </div>
                    `
                        : ""
                    }

                    ${
                      result.sampleData
                        ? `
                        <div class="section">
                            <h2>📋 Sample Data</h2>
                            ${generateSampleDataTable(result.sampleData, true)}
                            ${generateSampleDataTable(result.sampleData, false)}
                        </div>
                    `
                        : '<div class="section"><h2>Sample Data</h2><p class="text-muted">Sample data not loaded. Click "View Sample Data" to load it.</p></div>'
                    }

                    <div class="footer">
                        Generated by AI Infused Data Engineering Platform
                    </div>
                </body>
            </html>
        `);

    printWindow.document.close();
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 250);
  };

  const toggleTableExpansion = (index) => {
    setExpandedTables((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleProceedToAdvanced = () => {
    dispatch(nextStep());
  };

  // Helper function to format dates without time
  const formatDate = (dateStr) => {
    if (!dateStr) return dateStr;
    return String(dateStr).replace(/\s00:00:00$/, "");
  };

  if (validationLoading && multiTableResults.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-900 mb-4"></div>
        <p className="text-gray-600 text-lg">
          Running Validation for {selectedTablePairs.length} table pair(s)...
        </p>
        <p className="text-gray-500 text-sm mt-2">
          Checking row counts and data types...
        </p>
      </div>
    );
  }

  // Calculate overall statistics
  const stats = multiTableResults.reduce(
    (acc, result) => {
      if (result.rowCount) {
        acc.rowMatches += result.rowCount.match ? 1 : 0;
        acc.rowMismatches += result.rowCount.match ? 0 : 1;
      }
      return acc;
    },
    { rowMatches: 0, rowMismatches: 0 }
  );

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
          Row count and data type validation for {multiTableResults.length}{" "}
          table pair(s)
          {validationLoading && (
            <span className="ml-2 inline-flex items-center gap-1 text-blue-900">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-900"></div>
              <span className="font-medium">Validating...</span>
            </span>
          )}
        </p>
      </motion.div>

      {/* Overall Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6"
      >
        <div className="p-3 bg-white border rounded-lg">
          <div className="text-xs text-gray-500 mb-1">Total Validated</div>
          <div className="text-2xl font-bold text-gray-900">
            {multiTableResults.length}
          </div>
        </div>
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="text-xs text-green-700 mb-1">Row Count Matches</div>
          <div className="text-2xl font-bold text-green-600">
            {stats.rowMatches}
          </div>
        </div>
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="text-xs text-red-700 mb-1">Row Count Mismatches</div>
          <div className="text-2xl font-bold text-red-600">
            {stats.rowMismatches}
          </div>
        </div>
      </motion.div>

      {/* Detailed Results for Each Table */}
      <div className="space-y-3">
        {multiTableResults.map((result, index) => {
          const isExpanded = expandedTables[index];
          const hasError = result.error;
          const rowMatch = result.rowCount?.match;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="border rounded-lg bg-white overflow-hidden"
            >
              {/* Table Header - Clickable Accordion */}
              <div
                className="p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => toggleTableExpansion(index)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Expand/Collapse Icon */}
                    {isExpanded ? (
                      <FiChevronDown className="w-5 h-5 text-gray-600" />
                    ) : (
                      <FiChevronRight className="w-5 h-5 text-gray-600" />
                    )}
                    <FiDatabase className="w-5 h-5 text-blue-900" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">
                          {result.tablePair.source}
                        </span>
                        <FiArrowRight className="text-gray-400" />
                        <span className="font-semibold text-gray-900">
                          {result.tablePair.target}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  {hasError ? (
                    <Badge className="bg-red-100 text-red-800">Error</Badge>
                  ) : rowMatch ? (
                    <Badge className="bg-green-100 text-green-800">
                      <FiCheckCircle className="w-3 h-3 mr-1" />
                      Rows Match
                    </Badge>
                  ) : (
                    <Badge className="bg-red-100 text-red-800">
                      <FiXCircle className="w-3 h-3 mr-1" />
                      Rows Mismatch
                    </Badge>
                  )}
                </div>
              </div>

              {/* Details - Collapsible Content */}
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="p-4 space-y-4 border-t"
                >
                  {hasError ? (
                    <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                      <strong>Error:</strong> {result.error}
                    </div>
                  ) : (
                    <>
                      {/* Row Count */}
                      {result.rowCount && (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 mb-2">
                            Row Count
                          </h4>
                          <div className="grid grid-cols-3 gap-3">
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                              <div className="text-xs text-gray-600">
                                Source
                              </div>
                              <div className="text-lg font-bold text-blue-900">
                                {result.rowCount.source_count.toLocaleString()}
                              </div>
                            </div>
                            <div className="p-3 bg-green-50 border border-green-200 rounded">
                              <div className="text-xs text-gray-600">
                                Target
                              </div>
                              <div className="text-lg font-bold text-green-600">
                                {result.rowCount.target_count.toLocaleString()}
                              </div>
                            </div>
                            <div
                              className={cn(
                                "p-3 border rounded flex items-center justify-center",
                                result.rowCount.match
                                  ? "bg-green-50 border-green-200"
                                  : "bg-red-50 border-red-200"
                              )}
                            >
                              {result.rowCount.match ? (
                                <div className="text-center">
                                  <FiCheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
                                  <div className="text-xs font-semibold text-green-700">
                                    Match
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center">
                                  <FiXCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />
                                  <div className="text-xs font-semibold text-red-700">
                                    Mismatch
                                  </div>
                                  <div className="text-xs text-red-600">
                                    Diff:{" "}
                                    {Math.abs(
                                      result.rowCount.source_count -
                                        result.rowCount.target_count
                                    ).toLocaleString()}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Data Type Validation */}
                      {result.dataTypeValidation &&
                        !result.dataTypeValidation.error && (
                          <div className="mt-4">
                            <h4 className="text-sm font-semibold text-gray-900 mb-3">
                              Column-Wise Validation by Data Type
                            </h4>

                            {/* STRING COLUMNS */}
                            {result.dataTypeValidation.string_columns &&
                              result.dataTypeValidation.string_columns.length >
                                0 && (
                                <div className="mb-4 bg-white border-2 border-blue-300 rounded-lg overflow-hidden">
                                  <div className="bg-blue-100 px-4 py-2 border-b border-blue-300">
                                    <h5 className="font-bold text-blue-900 text-sm flex items-center gap-2">
                                      📝 STRING COLUMNS
                                      <Badge className="bg-blue-900 text-white text-xs">
                                        {
                                          result.dataTypeValidation
                                            .string_columns.length
                                        }{" "}
                                        columns
                                      </Badge>
                                    </h5>
                                  </div>
                                  <div className="overflow-x-auto">
                                    <Table>
                                      <TableHeader className="bg-gray-50">
                                        <TableRow>
                                          <TableHead>Source Column</TableHead>
                                          <TableHead>Target Column</TableHead>
                                          <TableHead>
                                            Source Text Count
                                          </TableHead>
                                          <TableHead>Source Distinct</TableHead>
                                          <TableHead>
                                            Target Text Count
                                          </TableHead>
                                          <TableHead>Target Distinct</TableHead>
                                          <TableHead>Status</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {result.dataTypeValidation.string_columns.map(
                                          (col, idx) => (
                                            <TableRow key={idx}>
                                              <TableCell className="font-medium">
                                                {col.source_column_name}
                                              </TableCell>
                                              <TableCell className="font-medium text-green-700">
                                                {col.target_column_name}
                                              </TableCell>
                                              <TableCell>
                                                {col.source_text_count?.toLocaleString()}
                                              </TableCell>
                                              <TableCell>
                                                {col.source_text_distinct_count?.toLocaleString()}
                                              </TableCell>
                                              <TableCell>
                                                {col.target_text_count?.toLocaleString()}
                                              </TableCell>
                                              <TableCell>
                                                {col.target_text_distinct_count?.toLocaleString()}
                                              </TableCell>
                                              <TableCell>
                                                {col.match ? (
                                                  <Badge className="bg-green-100 text-green-800">
                                                    ✓ Match
                                                  </Badge>
                                                ) : (
                                                  <Badge className="bg-red-100 text-red-800">
                                                    ✗ Mismatch
                                                  </Badge>
                                                )}
                                              </TableCell>
                                            </TableRow>
                                          )
                                        )}
                                      </TableBody>
                                    </Table>
                                  </div>
                                </div>
                              )}

                            {/* DATE COLUMNS */}
                            {result.dataTypeValidation.date_columns &&
                              result.dataTypeValidation.date_columns.length >
                                0 && (
                                <div className="mb-4 bg-white border-2 border-green-300 rounded-lg overflow-hidden">
                                  <div className="bg-green-100 px-4 py-2 border-b border-green-300">
                                    <h5 className="font-bold text-green-900 text-sm flex items-center gap-2">
                                      📅 DATE COLUMNS
                                      <Badge className="bg-green-600 text-white text-xs">
                                        {
                                          result.dataTypeValidation.date_columns
                                            .length
                                        }{" "}
                                        columns
                                      </Badge>
                                    </h5>
                                  </div>
                                  <div className="overflow-x-auto">
                                    <Table>
                                      <TableHeader className="bg-gray-50">
                                        <TableRow>
                                          <TableHead>Source Column</TableHead>
                                          <TableHead>Target Column</TableHead>
                                          <TableHead>Source Min</TableHead>
                                          <TableHead>Source Max</TableHead>
                                          <TableHead>Target Min</TableHead>
                                          <TableHead>Target Max</TableHead>
                                          <TableHead>Status</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {result.dataTypeValidation.date_columns.map(
                                          (col, idx) => {
                                            // Helper function to format date without time if it's 00:00:00
                                            const formatDate = (dateStr) => {
                                              if (!dateStr || dateStr === "N/A")
                                                return "N/A";
                                              // Remove time portion if it's 00:00:00
                                              return dateStr
                                                .replace(/\s+00:00:00$/, "")
                                                .replace(/T00:00:00.*$/, "");
                                            };

                                            return (
                                              <TableRow key={idx}>
                                                <TableCell className="font-medium">
                                                  {col.source_column_name}
                                                </TableCell>
                                                <TableCell className="font-medium text-green-700">
                                                  {col.target_column_name}
                                                </TableCell>
                                                <TableCell>
                                                  {formatDate(
                                                    col.source_table_date_min
                                                  )}
                                                </TableCell>
                                                <TableCell>
                                                  {formatDate(
                                                    col.source_table_date_max
                                                  )}
                                                </TableCell>
                                                <TableCell>
                                                  {formatDate(
                                                    col.target_table_date_min
                                                  )}
                                                </TableCell>
                                                <TableCell>
                                                  {formatDate(
                                                    col.target_table_date_max
                                                  )}
                                                </TableCell>
                                                <TableCell>
                                                  {col.match ? (
                                                    <Badge className="bg-green-100 text-green-800">
                                                      ✓ Match
                                                    </Badge>
                                                  ) : (
                                                    <Badge className="bg-red-100 text-red-800">
                                                      ✗ Mismatch
                                                    </Badge>
                                                  )}
                                                </TableCell>
                                              </TableRow>
                                            );
                                          }
                                        )}
                                      </TableBody>
                                    </Table>
                                  </div>
                                </div>
                              )}

                            {/* NUMERIC COLUMNS */}
                            {result.dataTypeValidation.numeric_columns &&
                              result.dataTypeValidation.numeric_columns.length >
                                0 && (
                                <div className="bg-white border-2 border-orange-300 rounded-lg overflow-hidden">
                                  <div className="bg-orange-100 px-4 py-2 border-b border-orange-300">
                                    <h5 className="font-bold text-orange-900 text-sm flex items-center gap-2">
                                      🔢 NUMERIC COLUMNS
                                      <Badge className="bg-orange-600 text-white text-xs">
                                        {
                                          result.dataTypeValidation
                                            .numeric_columns.length
                                        }{" "}
                                        columns
                                      </Badge>
                                    </h5>
                                  </div>
                                  <div className="overflow-x-auto">
                                    <Table>
                                      <TableHeader className="bg-gray-50">
                                        <TableRow>
                                          <TableHead>Source Column</TableHead>
                                          <TableHead>Target Column</TableHead>
                                          <TableHead>Source Min</TableHead>
                                          <TableHead>Source Max</TableHead>
                                          <TableHead>Source Avg</TableHead>
                                          <TableHead>Source Sum</TableHead>
                                          <TableHead>Target Min</TableHead>
                                          <TableHead>Target Max</TableHead>
                                          <TableHead>Target Avg</TableHead>
                                          <TableHead>Target Sum</TableHead>
                                          <TableHead>Status</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {result.dataTypeValidation.numeric_columns.map(
                                          (col, idx) => (
                                            <TableRow key={idx}>
                                              <TableCell className="font-medium">
                                                {col.source_column_name}
                                              </TableCell>
                                              <TableCell className="font-medium text-green-700">
                                                {col.target_column_name}
                                              </TableCell>
                                              <TableCell>
                                                {col.source_table_min !== null
                                                  ? col.source_table_min.toLocaleString()
                                                  : "N/A"}
                                              </TableCell>
                                              <TableCell>
                                                {col.source_table_max !== null
                                                  ? col.source_table_max.toLocaleString()
                                                  : "N/A"}
                                              </TableCell>
                                              <TableCell>
                                                {col.source_table_avg !== null
                                                  ? col.source_table_avg.toLocaleString(
                                                      undefined,
                                                      {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                      }
                                                    )
                                                  : "N/A"}
                                              </TableCell>
                                              <TableCell>
                                                {col.source_table_sum !== null
                                                  ? col.source_table_sum.toLocaleString()
                                                  : "N/A"}
                                              </TableCell>
                                              <TableCell>
                                                {col.target_table_min !== null
                                                  ? col.target_table_min.toLocaleString()
                                                  : "N/A"}
                                              </TableCell>
                                              <TableCell>
                                                {col.target_table_max !== null
                                                  ? col.target_table_max.toLocaleString()
                                                  : "N/A"}
                                              </TableCell>
                                              <TableCell>
                                                {col.target_table_avg !== null
                                                  ? col.target_table_avg.toLocaleString(
                                                      undefined,
                                                      {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                      }
                                                    )
                                                  : "N/A"}
                                              </TableCell>
                                              <TableCell>
                                                {col.target_table_sum !== null
                                                  ? col.target_table_sum.toLocaleString()
                                                  : "N/A"}
                                              </TableCell>
                                              <TableCell>
                                                {col.match ? (
                                                  <Badge className="bg-green-100 text-green-800">
                                                    ✓ Match
                                                  </Badge>
                                                ) : (
                                                  <Badge className="bg-red-100 text-red-800">
                                                    ✗ Mismatch
                                                  </Badge>
                                                )}
                                              </TableCell>
                                            </TableRow>
                                          )
                                        )}
                                      </TableBody>
                                    </Table>
                                  </div>
                                </div>
                              )}

                            {/* EXTRA/UNMATCHED COLUMNS */}
                            {((result.dataTypeValidation.extra_in_source &&
                              result.dataTypeValidation.extra_in_source.length >
                                0) ||
                              (result.dataTypeValidation.extra_in_target &&
                                result.dataTypeValidation.extra_in_target
                                  .length > 0)) && (
                              <div className="mt-4 bg-white border-2 border-yellow-300 rounded-lg overflow-hidden">
                                <div className="bg-yellow-100 px-4 py-2 border-b border-yellow-300">
                                  <h5 className="font-bold text-yellow-900 text-sm flex items-center gap-2">
                                    ⚠️ UNMATCHED COLUMNS
                                    <Badge className="bg-yellow-600 text-white text-xs">
                                      {(result.dataTypeValidation
                                        .extra_in_source?.length || 0) +
                                        (result.dataTypeValidation
                                          .extra_in_target?.length || 0)}{" "}
                                      columns
                                    </Badge>
                                  </h5>
                                  <p className="text-xs text-yellow-800 mt-1">
                                    Columns that exist in one table but not
                                    matched in the other
                                  </p>
                                </div>
                                <div className="overflow-x-auto">
                                  <Table>
                                    <TableHeader className="bg-gray-50">
                                      <TableRow>
                                        <TableHead>Column Name</TableHead>
                                        <TableHead>Column Type</TableHead>
                                        <TableHead>Status</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {result.dataTypeValidation.extra_in_source?.map(
                                        (col, idx) => (
                                          <TableRow
                                            key={`source-${idx}`}
                                            className="bg-red-50"
                                          >
                                            <TableCell className="font-medium">
                                              {col.column_name}
                                            </TableCell>
                                            <TableCell>
                                              <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                                                {col.column_type}
                                              </code>
                                            </TableCell>
                                            <TableCell>
                                              <Badge className="bg-red-100 text-red-800">
                                                📤 Missing in Target (Extra in
                                                Source)
                                              </Badge>
                                            </TableCell>
                                          </TableRow>
                                        )
                                      )}
                                      {result.dataTypeValidation.extra_in_target?.map(
                                        (col, idx) => (
                                          <TableRow
                                            key={`target-${idx}`}
                                            className="bg-blue-50"
                                          >
                                            <TableCell className="font-medium">
                                              {col.column_name}
                                            </TableCell>
                                            <TableCell>
                                              <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                                                {col.column_type}
                                              </code>
                                            </TableCell>
                                            <TableCell>
                                              <Badge className="bg-blue-100 text-blue-800">
                                                📥 Extra in Target (Missing in
                                                Source)
                                              </Badge>
                                            </TableCell>
                                          </TableRow>
                                        )
                                      )}
                                    </TableBody>
                                  </Table>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                      {/* Action Buttons - View Sample Data & Download PDF */}
                      <div className="mt-4 flex items-center justify-end gap-2 pt-3 border-t">
                        <Button
                          size="sm"
                          onClick={async () => {
                            const currentState =
                              expandedSampleData[index] || false;

                            if (!currentState && !result.sampleData) {
                              // Fetch sample data if not already loaded
                              await fetchSampleData(index);
                            }

                            setExpandedSampleData((prev) => ({
                              ...prev,
                              [index]: !currentState,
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
                          onClick={() =>
                            handleDownloadIndividualPDF(result, index)
                          }
                          className="h-8 text-xs bg-purple-600 hover:bg-purple-700 text-white"
                        >
                          <FiDownload className="w-3 h-3 mr-1" />
                          Download PDF
                        </Button>
                      </div>

                      {/* Sample Data Display */}
                      {result.sampleData && expandedSampleData[index] && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="mt-4 space-y-4 border-t pt-4"
                        >
                          <h4 className="text-sm font-semibold text-gray-900 mb-3">
                            📋 Sample Data (First 5 Rows)
                          </h4>

                          {/* Source Sample Data */}
                          <div className="bg-white border-2 border-blue-300 rounded-lg overflow-hidden">
                            <div className="bg-blue-100 px-4 py-2 border-b border-blue-300">
                              <h5 className="font-bold text-blue-900 text-sm">
                                Source: {result.tablePair.source}
                              </h5>
                            </div>
                            <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                              {result.sampleData.source_data &&
                              result.sampleData.source_data.rows &&
                              result.sampleData.source_data.rows.length > 0 ? (
                                <Table>
                                  <TableHeader className="bg-blue-50 sticky top-0">
                                    <TableRow>
                                      {result.sampleData.source_data.columns.map(
                                        (col, idx) => (
                                          <TableHead
                                            key={idx}
                                            className="text-xs font-semibold text-blue-900 border-r"
                                          >
                                            {col}
                                          </TableHead>
                                        )
                                      )}
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {result.sampleData.source_data.rows.map(
                                      (row, rowIdx) => (
                                        <TableRow key={rowIdx}>
                                          {row.map((cell, cellIdx) => (
                                            <TableCell
                                              key={cellIdx}
                                              className="text-xs border-r"
                                            >
                                              {cell === null ? (
                                                <span className="text-red-500 italic font-semibold">
                                                  NULL
                                                </span>
                                              ) : (
                                                formatDate(String(cell))
                                              )}
                                            </TableCell>
                                          ))}
                                        </TableRow>
                                      )
                                    )}
                                  </TableBody>
                                </Table>
                              ) : (
                                <div className="p-4 text-center text-gray-500">
                                  No source data available
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Target Sample Data */}
                          <div className="bg-white border-2 border-green-300 rounded-lg overflow-hidden">
                            <div className="bg-green-100 px-4 py-2 border-b border-green-300">
                              <h5 className="font-bold text-green-900 text-sm">
                                Target: {result.tablePair.target}
                              </h5>
                            </div>
                            <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                              {result.sampleData.target_data &&
                              result.sampleData.target_data.rows &&
                              result.sampleData.target_data.rows.length > 0 ? (
                                <Table>
                                  <TableHeader className="bg-green-50 sticky top-0">
                                    <TableRow>
                                      {result.sampleData.target_data.columns.map(
                                        (col, idx) => (
                                          <TableHead
                                            key={idx}
                                            className="text-xs font-semibold text-green-900 border-r"
                                          >
                                            {col}
                                          </TableHead>
                                        )
                                      )}
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {result.sampleData.target_data.rows.map(
                                      (row, rowIdx) => (
                                        <TableRow key={rowIdx}>
                                          {row.map((cell, cellIdx) => (
                                            <TableCell
                                              key={cellIdx}
                                              className="text-xs border-r"
                                            >
                                              {cell === null ? (
                                                <span className="text-red-500 italic font-semibold">
                                                  NULL
                                                </span>
                                              ) : (
                                                formatDate(String(cell))
                                              )}
                                            </TableCell>
                                          ))}
                                        </TableRow>
                                      )
                                    )}
                                  </TableBody>
                                </Table>
                              ) : (
                                <div className="p-4 text-center text-gray-500">
                                  No target data available
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Proceed to Advanced Validation Button */}
      {!validationLoading && multiTableResults.length > 0 && (
        <div className="flex justify-center items-center mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-300">
          <div className="text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Validation Successful!
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Ready for advanced AI-powered column matching and data content
              validation?
            </p>
            <Button
              onClick={handleProceedToAdvanced}
              className="bg-gradient-to-r from-blue-900 to-purple-600 hover:from-blue-950 hover:to-purple-700 text-white px-8 py-3 text-base"
            >
              <FiArrowRight className="w-5 h-5 mr-2" />
              Proceed to Advanced Validation
            </Button>
            <p className="text-xs text-gray-500 mt-2">
              Uses LLM for intelligent column matching and comprehensive data
              comparison
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BasicValidationResults;
