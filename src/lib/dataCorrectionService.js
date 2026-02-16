import { API_URLs } from './apis';
import axios from 'axios';

// Helper to normalize fetch responses and throw on non-2xx so callers can catch
async function handleResponse(response) {
  let data = null;
  let responseText = null;
  
  try {
    responseText = await response.text();
    if (responseText) {
      data = JSON.parse(responseText);
    }
  } catch (e) {
    // If JSON parsing fails, use the raw response text
    console.log('Failed to parse JSON response:', responseText);
  }

  if (response.ok) return data;

  // Enhanced error message with more context
  let message = `HTTP ${response.status} ${response.statusText}`;
  
  if (data && (data.error || data.message)) {
    message += `: ${data.error || data.message}`;
  } else if (responseText) {
    message += `: ${responseText}`;
  }

  console.error('API Error:', {
    url: response.url,
    status: response.status,
    statusText: response.statusText,
    data: data,
    rawResponse: responseText
  });

  throw new Error(message);
}

export const dataCorrectionService = {
  // Upload Excel file and create table
  async uploadExcel(file, tableName, primaryKey) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('table_name', tableName);
    formData.append('primary_key', primaryKey);
    const response = await fetch(API_URLs.dc_upload_excel, {
      method: 'POST',
      body: formData,
    });
    return await response.json();
  },

  // Preview Excel file
  async previewExcel(file) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(API_URLs.dc_excel_preview, {
      method: 'POST',
      body: formData,
    });
    return await response.json();
  },

  // Get all tables
  async getTables() {
    const response = await fetch(API_URLs.dc_get_tables);
    return await response.json();
  },

  // Get table info
  async getTableInfo(tableName) {
    const response = await fetch(API_URLs.dc_get_table_info(tableName));
    return await response.json();
  },

  // Get paginated table data
  async getTableData(tableName, page = 0, limit = 50) {
    const response = await fetch(API_URLs.dc_get_table_data(tableName, page, limit));
    return await response.json();
  },

  // Compare columns between two tables
  async compareTablesColumns(table1Name, table2Name) {
    if (!table1Name || !table2Name) {
      throw new Error('Both table1Name and table2Name must be provided and not undefined/null.');
    }
    const response = await fetch(API_URLs.dc_compare_tables_columns, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table1_name: table1Name, table2_name: table2Name }),
    });
    return await handleResponse(response);
  },

  // Generate similarity function
  async generateSimilarityFunction(table1Name, table2Name, selectedColumnsTable1, selectedColumnsTable2) {
    if (!table1Name || !table2Name) {
      throw new Error('Both table1Name and table2Name must be provided and not undefined/null.');
    }
    
    if (!selectedColumnsTable1 || selectedColumnsTable1.length === 0) {
      throw new Error('selectedColumnsTable1 must be provided and not empty.');
    }
    
    if (!selectedColumnsTable2 || selectedColumnsTable2.length === 0) {
      throw new Error('selectedColumnsTable2 must be provided and not empty.');
    }

    console.log('Generating similarity function with:', {
      table1_name: table1Name,
      table2_name: table2Name,
      selected_columns_table1: selectedColumnsTable1,
      selected_columns_table2: selectedColumnsTable2,
    });

    const response = await fetch(API_URLs.dc_generate_similarity_function, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table1_name: table1Name,
        table2_name: table2Name,
        selected_columns_table1: selectedColumnsTable1,
        selected_columns_table2: selectedColumnsTable2,
      }),
    });

    console.log('Similarity function response:', response.status, response.statusText);
    return await handleResponse(response);
  },

  // Start similarity processing job
  async startSimilarityProcessing(table1Name, table2Name, selectedColumns, similarityFunctionPath) {
    if (!table1Name || !table2Name) {
      throw new Error('Both table1Name and table2Name must be provided and not undefined/null.');
    }
    const response = await fetch(API_URLs.dc_start_similarity_processing, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table1_name: table1Name,
        table2_name: table2Name,
        selected_columns: selectedColumns,
        similarity_function_path: similarityFunctionPath,
      }),
    });
    return await handleResponse(response);
  },

  // Get job status
  async getJobStatus(jobId) {
    const response = await fetch(API_URLs.dc_get_job_status(jobId));
    return await response.json();
  },

  // Get all jobs
  async getAllJobs(limit = 100) {
    const response = await fetch(`${API_URLs.dc_get_all_jobs}?limit=${limit}`);
    return await response.json();
  },

  // Get job results
  async getJobResults(jobId, page = 1, perPage = 10) {
    const response = await fetch(`${API_URLs.dc_get_job_results(jobId)}?page=${page}&per_page=${perPage}`);
    return await response.json();
  },

  // Get latest successful job
  async getLatestSuccessfulJob() {
    const response = await fetch(API_URLs.dc_get_latest_successful_job);
    return await response.json();
  },

  // Delete job
  async deleteJob(jobId) {
    if (!jobId) {
      throw new Error('Job ID is required for deletion');
    }
    
    console.log('Deleting job:', jobId);
    
    const response = await fetch(API_URLs.dc_delete_job(jobId), {
      method: 'DELETE',
    });
    
    console.log('Delete job response:', response.status, response.statusText);
    return await handleResponse(response);
  },

  // Get job table data
  async getJobTableData(jobId, page = 1, limit = 20) {
    const response = await fetch(`${API_URLs.dc_get_job_table_data(jobId)}?page=${page}&limit=${limit}`);
    return await response.json();
  },

  // Retry a failed job by creating a new job with the same parameters
  async retryFailedJob(jobId) {
    if (!jobId) throw new Error('Job ID is required to retry the job');
    
    // First, get the failed job details
    const jobDetails = await this.getJobStatus(jobId);
    if (!jobDetails || !jobDetails.status) {
      throw new Error('Failed to fetch job details for retry');
    }
    
    const job = jobDetails.status;
    if (job.status !== 'failed') {
      throw new Error(`Can only retry failed jobs. Current status: ${job.status}`);
    }
    
    // Extract job parameters
    const table1Name = job.table1_name;
    const table2Name = job.table2_name;
    const selectedColumns = job.selected_columns || [];
    
    if (!table1Name || !table2Name) {
      throw new Error('Job is missing required table names');
    }
    
    // Create a new pending job
    const pendingJobResponse = await fetch(API_URLs.dc_create_pending_job, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table1_name: table1Name,
        table2_name: table2Name,
        selected_columns_table1: selectedColumns,
        selected_columns_table2: selectedColumns,
        status: 'pending',
        message: `Retrying failed job ${jobId}...`
      }),
    });
    
    if (!pendingJobResponse.ok) {
      throw new Error('Failed to create retry job');
    }
    
    const pendingJobData = await pendingJobResponse.json();
    const newJobId = pendingJobData.job_id;
    
    // Start the background processing for the new job
    try {
      // Generate similarity function
      const functionResponse = await fetch(API_URLs.dc_generate_similarity_function, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table1_name: table1Name,
          table2_name: table2Name,
          selected_columns_table1: selectedColumns,
          selected_columns_table2: selectedColumns,
        }),
      });
      
      if (!functionResponse.ok) {
        throw new Error('Failed to generate similarity function for retry');
      }
      
      const functionData = await functionResponse.json();
      
      // Start processing
      const processResponse = await fetch(API_URLs.dc_start_similarity_processing, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table1_name: table1Name,
          table2_name: table2Name,
          selected_columns: selectedColumns,
          similarity_function_path: functionData.function_path,
          existing_job_id: newJobId
        }),
      });
      
      if (!processResponse.ok) {
        throw new Error('Failed to start processing for retry job');
      }
      
      const processData = await processResponse.json();
      
      return {
        success: true,
        message: `Job retry started successfully. New job ID: ${newJobId}`,
        new_job_id: newJobId,
        original_job_id: jobId
      };
      
    } catch (error) {
      // If background processing fails, still return success since the job was created
      return {
        success: true,
        message: `Retry job created (${newJobId}) but processing may need manual start`,
        new_job_id: newJobId,
        original_job_id: jobId,
        warning: error.message
      };
    }
  },

  // Get similarity suggestions
  async getSimilaritySuggestions(jobId, table1RecordId) {
    const response = await fetch(API_URLs.dc_get_similarity_suggestions, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: jobId, table1_record_id: table1RecordId }),
    });
    return await response.json();
  },

  // Get similar records
  async getSimilarRecords(jobId, tableName, primaryKeyValue, minThreshold = 0.3) {
    const response = await fetch(API_URLs.dc_get_similar_records, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job_id: jobId,
        table_name: tableName,
        primary_key_value: primaryKeyValue,
        min_threshold: minThreshold,
      }),
    });
    return await response.json();
  },

  // Analyze record improvements
  async analyzeRecordImprovements(currentRecord, similarRecords = [], context = {}) {
    const response = await fetch(API_URLs.dc_analyze_record_improvements, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_record: currentRecord,
        similar_records: similarRecords,
        context: context,
      }),
    });
    return await response.json();
  },

  // Generate golden record
  async generateGoldenRecord(similarRecords) {
    const response = await fetch(API_URLs.dc_generate_golden_record, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ similar_records: similarRecords }),
    });
    return await response.json();
  },
};
