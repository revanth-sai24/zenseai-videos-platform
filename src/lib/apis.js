const baseURL = 'http://localhost:5000';
//  const baseURL = 'https://python-flaskapis.azure-api.net/aiinfuseddataengineering';

export const API_URLs = {
    baseURL,

    // Connection manager
    get_connections: `${baseURL}/config`,
    create_connection: `${baseURL}/config`,
    update_connection: `${baseURL}/config`,
    delete_connection: `${baseURL}/config`,
    test_connection: `${baseURL}/db/test`,
    test_azure_datalake: `${baseURL}/datalake/test`,

    // Authentication APIs
    login_api: `${baseURL}/login`,
    logout_api: `${baseURL}/logout`,
    refresh_token_api: `${baseURL}/refresh`,
    session_status_api: `${baseURL}/api/session-status`,
    sessions_api: `${baseURL}/api/sessions`,

    // Smart pipelines
    ingestion_chat: `${baseURL}/chat`,


    // Data Quality (integrated with main backend)
    dq_generate_report: `${baseURL}/generate_report`,
    dq_update_rules: `${baseURL}/api/update_rules`,
    dq_get_rules: `${baseURL}/api/get_rules`,
    dq_get_query: `${baseURL}/api/get_query`,
    dq_get_scores: `${baseURL}/api/get_scores`,
    dq_download: `${baseURL}/api/download`,

    // Data Quality Framework (new DQ rules management)
    dq_add_rules: `${baseURL}/add_rules`,
    dq_get_framework_rules: `${baseURL}/get_dq_rules`,
    dq_dropdown_data: `${baseURL}/api/dropdown-data`,


    // Data masking
    get_databases: `${baseURL}/pg_databases`,
    get_schemas: `${baseURL}/pg_schemas`,
    get_tables: `${baseURL}/pg_tables`,
    get_masking_table_columns: `${baseURL}/pg_table_columns`,
    detect_pii: `${baseURL}/detect_pii`,
    save_mask_config: `${baseURL}/save_mask_config`,
    preview_top10: `${baseURL}/pg_top10`,
    download_all: `${baseURL}/pg_all`,
    apply_masking: `${baseURL}/pg_mask`,
    update_with_mask: `${baseURL}/pg_update_with_mask`,
    anonymize: `${baseURL}/pg_anonymize`,
    insert_with_mask: `${baseURL}/insert_with_mask`,
    // Script generation - data masking
    generate_masking_script: `${baseURL}/generate_masking_script`,
    supported_platforms: `${baseURL}/supported_platforms`,
    masking_options: `${baseURL}/masking_options`,
    get_connections_mask: `${baseURL}/connections/mask`,

    // Data profiling
    // fetch_table: `${baseURL}/config/fetch_table`,
    connect_and_pull: `${baseURL}/db/connection`,
    technical_summary: `${baseURL}/profile/technical/summary`,
    technical_top_values: `${baseURL}/profile/technical/top-and-null-values`,
    technical_survivorship: `${baseURL}/profile/technical/survivorship`,
    technical_duplicates: `${baseURL}/profile/technical/duplicates`,
    technical_columns: `${baseURL}/profile/technical/columns`,
    business_profile: `${baseURL}/profile/business/profile`,
    business_comprehensive: `${baseURL}/profile/business/comprehensive`,

    // Metadata management
    get_user_connections: `${baseURL}/get_conn`, // /get_conn/{user_id}
    get_domains: `${baseURL}/metadata/getDomains`,
    get_tables_by_domain: `${baseURL}/metadata/getTablebyDomain`,
    get_table_metadata: `${baseURL}/metadata/getTableMetadata`,
    enrich_metadata: `${baseURL}/metadata/getEnrichedMetaData`,
    save_metadata: `${baseURL}/metadata/saveMetaData`,
    list_source_tables: `${baseURL}/metadata/listSourceTables`,
    insert_table_metadata: `${baseURL}/metadata/insertTableMetadata`,
    update_metadata: `${baseURL}/metadata/updateMetaData`,
    delete_metadata: `${baseURL}/metadata/deleteMetaData`,


    //model IQ management
    get_model_domains: `${baseURL}/model/getDomains`,
    get_model_tables_by_domain: `${baseURL}/model/getTablebyDomain`,
    create_model_dataset: `${baseURL}/model/createModelDataset`,
    get_model_table_relationships: `${baseURL}/model/getTableRelationships`,
    add_model_manual_relationship: `${baseURL}/model/addManualRelationship`,
    delete_manual_relationship: `${baseURL}/metadata/deleteManualRelationship`,
    get_model_table_columns: `${baseURL}/model/getTableColumns`,
    get_model_columns_by_tables: `${baseURL}/model/getColumnsByTables`,
    get_user_connections: `${baseURL}/get_conn`, // /get_conn/{user_id}
    list_source_tables: `${baseURL}/metadata/listSourceTables`,
    llm_generated_relationships: `${baseURL}/model/llm_generated_relationship`,
    download_relationships: `${baseURL}/model/downloadRelationships`,
    download_model_documentation: `${baseURL}/model/downloadModelDocumentation`,

    //knowledge curation
    week_data: `${baseURL}/api/week_data`,
    graph_data: `${baseURL}/api/graph_data`,
    get_file_statistics: `${baseURL}/api/file-stats`,
    get_all_uploaded_files: `${baseURL}/api/all-files`,
    kc_upload: `${baseURL}/api/upload`,    // Git Repository APIs
    kc_get_prompt: `${baseURL}/prompt`, // GET /prompt/<doc_type>
    kc_repo_contents: `${baseURL}/api/repo-contents`, // GET /api/repo-contents/<owner>/<repo>/<path>
    kc_get_source_details: `${baseURL}/api/get-source-details`,
    kc_delete_file: `${baseURL}/api/delete-file`, // DELETE /api/delete-file/<file_id>

    // Database DDL endpoints
    get_ddl_statements: `${baseURL}/api/database/getDDLStatements`, // POST 
    get_table_ddl: `${baseURL}/api/database/getTableDDL`, // POST 
    generate_from_ddl: `${baseURL}/api/generate-from-ddl`, // POST 
    available_ddl_files: `${baseURL}/api/database/available-ddl-files`, // GET
    get_procedures: `${baseURL}/api/database/getProcedures`, // POST
    available_procedure_files: `${baseURL}/api/database/available-procedure-files`, // GET
    get_functions: `${baseURL}/api/database/getFunctions`, // POST
    available_function_files: `${baseURL}/api/database/available-function-files`, // GET 

    //Tech-modernization
    tm_week_data: `${baseURL}/api/week_data`,
    tm_graph_data: `${baseURL}/api/graph_data`,
    tm_get_file_statistics: `${baseURL}/api/file-stats`,
    tm_get_all_uploaded_files: `${baseURL}/api/all-files`,
    tm_upload: `${baseURL}/api/upload`,    // Git Repository APIs
    tm_get_prompt: `${baseURL}/prompt`, // GET /prompt/<doc_type>
    tm_repo_contents: `${baseURL}/api/repo-contents`, // GET /api/repo-contents/<owner>/<repo>/<path>
    tm_get_source_details: `${baseURL}/api/get-source-details`,
    tm_delete_file: `${baseURL}/api/delete-file`, // DELETE /api/delete-file/<file_id>

    // Code Migration APIs (AbInitio to StreamSets, Informatica to DataStage)
    code_migration_streamsets: `${baseURL}/api/code-migration/streamsets`, // POST - AbInitio to StreamSets migration
    code_migration_datastage: `${baseURL}/api/code-migration/datastage`, // POST - Informatica to DataStage migration
    code_migration_download: (filename) => `${baseURL}/api/code-migration/download/${filename}`, // GET - Download migration output file
    find_output_file: (baseFilename) => `${baseURL}/api/find-output-file/${baseFilename}`, // GET - Find migration output file
    download_output_file: (filename) => `${baseURL}/api/download-output-file/${filename}`, // GET - Download migration output as .txt

    // Stepper Data Ingestion
    stepper_resources: `${baseURL}/resources`,
    stepper_establish_connections: `${baseURL}/establish_connections`,
    stepper_configure_mdd: `${baseURL}/configure_mdd`,
    stepper_download_code: `${baseURL}/download_code`,

    // Data Reconciliation / Data Correction endpoints
    dc_upload_excel: `${baseURL}/api/data-reconciliation/upload`, // POST
    dc_excel_preview: `${baseURL}/api/data-reconciliation/excel-preview`, // POST
    dc_get_tables: `${baseURL}/api/data-reconciliation/tables`, // GET
    dc_get_table_info: (table) => `${baseURL}/api/data-reconciliation/tables/${table}`, // GET
    dc_get_table_data: (table, page, limit) => `${baseURL}/api/data-reconciliation/tables/${table}/data?page=${page}&limit=${limit}`, // GET
    dc_compare_tables_columns: `${baseURL}/api/data-reconciliation/compare-tables-columns`, // POST
    dc_generate_similarity_function: `${baseURL}/api/data-reconciliation/generate-similarity-function`, // POST
    dc_start_similarity_processing: `${baseURL}/api/data-reconciliation/start-similarity-processing`, // POST
    dc_get_similarity_suggestions: `${baseURL}/api/data-reconciliation/similarity-suggestions`, // POST
    dc_get_similar_records: `${baseURL}/api/data-reconciliation/get-similar-records`, // POST
    dc_analyze_record_improvements: `${baseURL}/api/data-reconciliation/analyze-record-improvements`, // POST
    dc_generate_golden_record: `${baseURL}/api/data-reconciliation/generate-golden-record`, // POST
    dc_get_job_status: (jobId) => `${baseURL}/api/data-reconciliation/job-status/${jobId}`, // GET
    dc_get_all_jobs: `${baseURL}/api/data-reconciliation/jobs`, // GET
    dc_get_job_results: (jobId) => `${baseURL}/api/data-reconciliation/jobs/${jobId}/results`, // GET
    dc_get_latest_successful_job: `${baseURL}/api/data-reconciliation/jobs/latest-successful`, // GET
    dc_delete_job: (jobId) => `${baseURL}/api/data-reconciliation/jobs/${jobId}`, // DELETE
    dc_get_job_table_data: (jobId) => `${baseURL}/api/data-reconciliation/job-table-data/${jobId}`, // GET
    dc_check_record_suggestions: `${baseURL}/api/data-reconciliation/suggestions/check-record`, // POST
    dc_bulk_ai_suggestions: `${baseURL}/api/data-reconciliation/bulk-ai-suggestions`, // POST
    dc_delete_table: (tableName) => `${baseURL}/api/data-reconciliation/tables/${tableName}`, // DELETE
    // Target table operations (new)
    dc_apply_individual_suggestion: `${baseURL}/api/data-reconciliation/apply-individual-suggestion`, // POST
    dc_apply_bulk_suggestions: `${baseURL}/api/data-reconciliation/apply-bulk-suggestions`, // POST
    dc_get_target_tables: `${baseURL}/api/data-reconciliation/target-tables`, // GET
    dc_get_target_table_data: (tableName, page, limit) => `${baseURL}/api/data-reconciliation/target-tables/${tableName}/data?page=${page}&limit=${limit}`, // GET
    dc_get_target_table_summary: (tableName) => `${baseURL}/api/data-reconciliation/target-tables/${tableName}/summary`, // GET
    dc_create_pending_job: `${baseURL}/api/data-reconciliation/create-pending-job`, // POST
    dc_get_dashboard_stats: `${baseURL}/api/data-reconciliation/dashboard/stats`, // GET
    dc_force_job_processing: (jobId) => `${baseURL}/api/data-reconciliation/force-job-processing/${jobId}`, // POST

    // Connection Manager Integration for Data Reconciliation
    dc_get_connections: `${baseURL}/api/data-reconciliation/connections`, // GET
    dc_get_connection_tables: (connectionName) => `${baseURL}/api/data-reconciliation/connections/${connectionName}/tables`, // GET
    dc_get_all_connection_tables: `${baseURL}/api/data-reconciliation/all-connection-tables`, // GET - Optimized batch loading
    dc_get_table_columns_from_connection: (connectionName, tableName) => `${baseURL}/api/data-reconciliation/connections/${connectionName}/tables/${tableName}/columns`, // GET
    dc_compare_connection_tables_columns: `${baseURL}/api/data-reconciliation/compare-connection-tables-columns`, // POST

    // History Flow Agent
    hfa_get_connections: `${baseURL}/connections/db`, // GET
    hfa_get_tables: `${baseURL}/dbtables`, // POST
    hfa_get_table_data: `${baseURL}/api/table_data`, // POST
    hfa_suggest_mapping: `${baseURL}/api/mapping/suggest`, // POST
    hfa_transform_and_save: `${baseURL}/api/jobs/transform_and_save`, // POST
    hfa_get_target_data: `${baseURL}/api/target_data`, // POST
    hfa_get_table_row_count: `${baseURL}/get_table_row_count`, // POST
    hfa_list_jobs: `${baseURL}/api/jobs`, // GET
    hfa_job_detail: (jobId) => `${baseURL}/api/jobs/${jobId}`, // GET
    hfa_delete_job: (jobId) => `${baseURL}/api/jobs/${jobId}`, // DELETE
    hfa_job_validation: (jobId) => `${baseURL}/api/jobs/${jobId}/validation`, // GET
    hfa_fetch_tables: (jobId, limit) => `${baseURL}/api/jobs/${jobId}/fetchTables?limit=${limit}`, // GET - New endpoint for advanced validation
    hfa_new_rows_count: `${baseURL}/api/mapping/new_rows_count`, // POST
    get_connections_db: `${baseURL}/connections/db`,  //GET
    get_tables_db: `${baseURL}/dbtables`,      //POST
    // Row Counts API
    getRowCounts: `${baseURL}/api/row_counts`, // POST
    hfa_saved_mapping: `${baseURL}/api/mapping/stored`, // POST
    hfa_save_mapping_config: `${baseURL}/api/mapping/save_config`, // POST



    // Synthetic Data Generator endpoints
    synthetic_data_upload: `${baseURL}/api/synthetic-data/upload`,
    synthetic_data_generate: `${baseURL}/api/synthetic-data/generate`,
    synthetic_data_validate: `${baseURL}/api/synthetic-data/validate`,
    synthetic_data_filter: `${baseURL}/api/synthetic-data/filter`,
    synthetic_data_validate_relationships: `${baseURL}/api/synthetic-data/validate-relationships`,
    synthetic_data_download: `${baseURL}/api/synthetic-data/download`,
    synthetic_data_get_metadata: `${baseURL}/api/synthetic-data/metadata`,
    synthetic_data_update_metadata: `${baseURL}/api/synthetic-data/metadata`,
    synthetic_data_get_types: `${baseURL}/api/synthetic-data/types`,

    // Synthetic Data Generation
    // synthetic_data_upload: `${baseURL}/api/synthetic-data/upload`,
    // synthetic_data_generate: `${baseURL}/api/synthetic-data/generate`,
    // synthetic_data_validate: `${baseURL}/api/synthetic-data/validate`,
    // synthetic_data_filter: `${baseURL}/api/synthetic-data/filter`,
    // synthetic_data_preview: `${baseURL}/api/synthetic-data/preview`
    // Pipeline Validation
    validation_get_connections: `${baseURL}/api/validation/get-connections`,      // GET-
    validation_get_tables: `${baseURL}/api/validation/get-tables`,                // POST- 
    validation_get_matched_tables: `${baseURL}/api/validation/get-matched-tables`,// POST- 
    validation_validate_columns: `${baseURL}/api/validation/validate-columns`,    // POST- 
    validation_validate_row_count: `${baseURL}/api/validation/validate-row-count`,// POST-
    validation_validate_data_content: `${baseURL}/api/validation/validate-data-content`, // POST -
    validation_validate_columns_by_datatype: `${baseURL}/api/validation/validate-columns-by-datatype`, // POST- 
    validation_get_sample_data: `${baseURL}/api/validation/get-sample-data`,      // POST-
    validation_get_results: `${baseURL}/api/validation/get-validation-results`,   // GET 
    validation_reset_session: `${baseURL}/api/validation/reset-session`,          // POST 

  // DataForge - Synthetic Data Generation endpoints
    dataforge_get_connections: `${baseURL}/api/synthetic-data/connections/available`, // GET
    dataforge_get_connection_tables: (connectionId) => `${baseURL}/api/synthetic-data/connections/${connectionId}/tables`, // GET
    dataforge_get_table_metadata: (connectionId, tableName) => `${baseURL}/api/synthetic-data/connections/${connectionId}/tables/${tableName}/metadata`, // GET
    dataforge_test_connection: (connectionId) => `${baseURL}/api/synthetic-data/connections/${connectionId}/test`, // POST
    dataforge_fetch_metadata: `${baseURL}/api/multiple/fetchtablemetadata/`, // POST
    dataforge_visualize_relationships: `${baseURL}/api/multiple/visualize`, // POST
    dataforge_generate_data: `${baseURL}/api/multiple/new_samples`, // POST
    dataforge_get_table_rows: `${baseURL}/api/multiple/fetch_table_rows`, // GET/POST
    dataforge_regenerate_config: (configId) => `${baseURL}/api/multiple/regenerate_samples/${configId}`, // POST
};

// Individual endpoint exports for easier imports
export const LOGIN_URL = API_URLs.login_api;
export const LOGOUT_URL = API_URLs.logout_api;
export const REFRESH_TOKEN_URL = API_URLs.refresh_token_api;
export const SESSION_STATUS_URL = API_URLs.session_status_api;
export const SESSIONS_URL = API_URLs.sessions_api;
