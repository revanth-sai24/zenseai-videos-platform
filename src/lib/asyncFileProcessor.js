/**
 * Async File Processor Utility
 * 
 * A production-ready utility for processing multiple files asynchronously in parallel.
 * Uses Promise.allSettled for resilient parallel execution where individual failures
 * don't affect other file processing.
 * 
 * Features:
 * - True parallel processing (all files at once)
 * - Individual file status tracking
 * - Graceful error handling per file
 * - Progress callbacks for real-time UI updates
 * - AbortController support for cancellation
 */

/**
 * Process ALL files in parallel simultaneously with status callbacks
 * No concurrency limit - all files are processed at once
 * 
 * @param {Object} options - Configuration options
 * @param {Array} options.files - Array of file objects to process
 * @param {Array} options.docTypes - Array of document types (for KC) or single target (for TM)
 * @param {Function} options.processFn - Async function to process each file/docType combination
 * @param {Function} options.onStatusUpdate - Callback when a file's status changes
 * @param {Function} options.onComplete - Callback when all processing is complete
 * @param {AbortSignal} options.signal - Optional AbortController signal for cancellation
 * @returns {Promise<Object>} - Summary of processing results
 */
export async function processFilesInParallel({
    files,
    docTypes,
    processFn,
    onStatusUpdate,
    onComplete,
    signal = null
}) {
    const results = {
        successful: 0,
        failed: 0,
        total: 0,
        details: []
    };

    // Create all job combinations (file + docType)
    const jobs = [];
    for (const file of files) {
        for (const docType of docTypes) {
            jobs.push({ file, docType });
        }
    }

    results.total = jobs.length;

    // Process ALL files in parallel at once using Promise.allSettled
    const allPromises = jobs.map(async ({ file, docType }) => {
        const jobId = `${file.fileName || file.name}-${docType}`;

        // Check for abort signal before starting
        if (signal?.aborted) {
            console.log(`Processing aborted for ${jobId}`);
            return { status: 'rejected', jobId, reason: new Error('Aborted') };
        }

        try {
            // Notify status update: processing
            if (onStatusUpdate) {
                onStatusUpdate({
                    id: file.uploadId,
                    fileName: file.fileName || file.name,
                    docType,
                    status: 'processing'
                });
            }

            // Execute the processing function
            const result = await processFn(file, docType);

            // Notify status update: successful
            if (onStatusUpdate) {
                onStatusUpdate({
                    id: file.uploadId,
                    fileName: file.fileName || file.name,
                    docType,
                    status: 'successful',
                    result
                });
            }

            return { status: 'fulfilled', jobId, result };

        } catch (error) {
            console.error(`Error processing ${jobId}:`, error);

            // Notify status update: failed
            if (onStatusUpdate) {
                onStatusUpdate({
                    id: file.uploadId,
                    fileName: file.fileName || file.name,
                    docType,
                    status: 'failed',
                    error: error.message || 'Unknown error'
                });
            }

            return { status: 'rejected', jobId, reason: error };
        }
    });

    // Wait for ALL files to complete processing (parallel)
    const allResults = await Promise.allSettled(allPromises);

    // Aggregate results
    allResults.forEach((result, index) => {
        const actualResult = result.value || result;
        if (actualResult.status === 'fulfilled') {
            results.successful++;
        } else {
            results.failed++;
        }
        results.details.push({
            job: jobs[index],
            ...actualResult
        });
    });

    // Call completion callback
    if (onComplete) {
        onComplete(results);
    }

    return results;
}

/**
 * Create a processing function for Knowledge Curation (GitHub files)
 */
export function createKCProcessor({
    uploadMutation,
    selectedModel,
    selectedRepo,
    selectedOwner,
    currentFolderPath,
    savedPrompts
}) {
    return async (file, docType) => {
        const fileName = typeof file === 'string' ? file : (file.fileName || file.name);
        const filePath = typeof file === 'string'
            ? (currentFolderPath ? `${currentFolderPath}/${file}` : file)
            : (file.filePath || file.path);

        const formData = new FormData();
        formData.append("model_choice", selectedModel);
        formData.append("doc_type", docType);
        formData.append("repo", selectedRepo);
        formData.append("owner", selectedOwner);
        formData.append("source_name", "github");
        formData.append("file_path", filePath);

        // Add modified prompt if exists
        const editedPrompt = savedPrompts?.[docType];
        if (editedPrompt) {
            formData.append("modified_prompt", "true");
            formData.append("modified_prompt_content", editedPrompt);
        } else {
            formData.append("modified_prompt", "false");
        }

        return uploadMutation(formData);
    };
}

/**
 * Create a processing function for DDL/Procedure generation
 */
export function createDDLProcessor({
    generateMutation,
    selectedModel,
    objectType,
    savedPrompts
}) {
    return async (file, docType) => {
        const tableName = typeof file === 'string' ? file : (file.fileName || file.name);

        const payload = {
            model_choice: selectedModel,
            doc_type: docType,
            table_names: [tableName],
            object_type: objectType
        };

        // Add modified prompt if exists
        const editedPrompt = savedPrompts?.[docType];
        if (editedPrompt) {
            payload.modified_prompt = "true";
            payload.modified_prompt_content = editedPrompt;
        } else {
            payload.modified_prompt = "false";
        }

        return generateMutation(payload);
    };
}

/**
 * Create a processing function for Tech Modernization code migration
 */
export function createTMProcessor({
    uploadMutation,
    streamSetsMutation,
    dataStageMutation,
    selectedModel,
    selectedRepo,
    selectedOwner,
    currentFolderPath,
    savedPrompts,
    isStreamSetsMode = false,
    isDataStageMode = false
}) {
    return async (file, docType) => {
        const fileName = typeof file === 'string' ? file : (file.fileName || file.name);
        const filePath = typeof file === 'string'
            ? (currentFolderPath ? `${currentFolderPath}/${file}` : file)
            : (file.filePath || file.path);

        // Use StreamSets mutation for AbInitio files
        if (isStreamSetsMode && streamSetsMutation) {
            return streamSetsMutation({
                model_choice: selectedModel,
                doc_type: docType,
                repo: selectedRepo,
                owner: selectedOwner,
                source_name: "github",
                file_path: filePath,
                modified_prompt: savedPrompts?.[docType] ? "true" : "false",
                modified_prompt_content: savedPrompts?.[docType] || ""
            });
        }

        // Use DataStage mutation for Informatica files
        if (isDataStageMode && dataStageMutation) {
            return dataStageMutation({
                model_choice: selectedModel,
                doc_type: docType,
                repo: selectedRepo,
                owner: selectedOwner,
                source_name: "github",
                file_path: filePath,
                modified_prompt: savedPrompts?.[docType] ? "true" : "false",
                modified_prompt_content: savedPrompts?.[docType] || ""
            });
        }

        // Default: use regular upload mutation
        const formData = new FormData();
        formData.append("model_choice", selectedModel);
        formData.append("doc_type", docType);
        formData.append("repo", selectedRepo);
        formData.append("owner", selectedOwner);
        formData.append("source_name", "github");
        formData.append("file_path", filePath);

        // Add modified prompt if exists
        const editedPrompt = savedPrompts?.[docType];
        if (editedPrompt) {
            formData.append("modified_prompt", "true");
            formData.append("modified_prompt_content", editedPrompt);
        } else {
            formData.append("modified_prompt", "false");
        }

        return uploadMutation(formData);
    };
}

/**
 * Generate unique upload ID for tracking
 * @param {string} fileName - Name of the file
 * @param {string} docType - Document type
 * @returns {string} - Unique upload ID
 */
export function generateUploadId(fileName, docType) {
    return `${fileName}-${docType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Prepare pending upload objects for Redux store
 * @param {Array} files - Array of file names or file objects
 * @param {Array} docTypes - Array of document types
 * @param {Object} metadata - Additional metadata (repo, owner, etc.)
 * @returns {Array} - Array of pending upload objects
 */
export function preparePendingUploads(files, docTypes, metadata = {}) {
    const pendingUploads = [];
    const filesWithIds = [];

    for (const file of files) {
        const fileName = typeof file === 'string' ? file : (file.fileName || file.name);
        const filePath = typeof file === 'string' ? file : (file.filePath || file.path || file);

        for (const docType of docTypes) {
            const uploadId = generateUploadId(fileName, docType);

            filesWithIds.push({
                uploadId,
                fileName,
                filePath,
                docType
            });

            pendingUploads.push({
                id: uploadId,
                fileName,
                filePath,
                docType,
                repo: metadata.repo || 'Unknown',
                owner: metadata.owner || 'Unknown',
                status: 'pending',
                timestamp: new Date().toISOString()
            });
        }
    }

    return { pendingUploads, filesWithIds };
}

export default {
    processFilesInParallel,
    createKCProcessor,
    createDDLProcessor,
    createTMProcessor,
    generateUploadId,
    preparePendingUploads
};
