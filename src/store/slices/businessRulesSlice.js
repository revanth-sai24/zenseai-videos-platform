import { API_URLs } from "@/lib/apis";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = API_URLs.baseURL;

// Async thunks for API calls
export const fetchDatasets = createAsyncThunk(
  "businessRules/fetchDatasets",
  async (forceRefresh = false, { rejectWithValue }) => {
    try {
      if (!forceRefresh) {
        const cached = getDatasetsFromLocalStorage();
        if (cached && Array.isArray(cached) && cached.length > 0) {
          return cached;
        }
      }

      const response = await axios.get(`${API_BASE_URL}/api/get_datasets`);
      const data = response.data;

      if (!data.success) {
        return rejectWithValue(data.message || "Failed to fetch datasets");
      }

      setDatasetsToLocalStorage(data.datasets || []);
      return data.datasets || [];
    } catch (error) {
      // Handle axios error response structure
      if (error.response) {
        // Server responded with error status
        const errorMessage =
          error.response.data?.message ||
          error.response.statusText ||
          "Server error";
        return rejectWithValue(errorMessage);
      } else if (error.request) {
        // Request was made but no response received
        return rejectWithValue("Network error - no response from server");
      } else {
        // Something else happened
        return rejectWithValue(error.message || "Network error");
      }
    }
  }
);

export const generateBusinessRules = createAsyncThunk(
  "businessRules/generateBusinessRules",
  async ({ rules, dataset_name, connection_name }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/generate_business_rule_sqls`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            rules,
            dataset_name,
            connection_name,
          }),
        }
      );

      const data = await response.json();

      if (!data.success) {
        return rejectWithValue(
          data.message || "Failed to generate business rules"
        );
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message || "Network error");
    }
  }
);

export const loadSavedRulesFromStorage = createAsyncThunk(
  "businessRules/loadSavedRulesFromStorage",
  async ({ dataset_name, connection_name }, { rejectWithValue }) => {
    try {
      const storedRules = loadSavedRulesFromStorageHelper(
        dataset_name,
        connection_name
      );

      if (storedRules) {
        return {
          rules: storedRules,
          fromCache: true,
        };
      } else {
        return {
          rules: [],
          fromCache: false,
        };
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Add new thunk to clear saved rules cache
export const clearSavedRulesCache = createAsyncThunk(
  "businessRules/clearSavedRulesCache",
  async ({ dataset_name, connection_name }, { rejectWithValue }) => {
    try {
      clearSavedRulesFromStorage(dataset_name, connection_name);
      return { cleared: true };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Update the fetchSavedBusinessRules thunk to save to localStorage
export const fetchSavedBusinessRules = createAsyncThunk(
  "businessRules/fetchSavedBusinessRules",
  async (
    { dataset_name, connection_name, forceRefresh = false },
    { rejectWithValue }
  ) => {
    try {
      // Check cache first unless force refresh is requested
      if (!forceRefresh) {
        const cachedRules = loadSavedRulesFromStorageHelper(
          dataset_name,
          connection_name
        );
        if (cachedRules && cachedRules.length > 0) {
          return {
            rules: cachedRules,
            fromCache: true,
            dataset_name,
            connection_name,
          };
        }
      }

      // Fetch from API
      const queryParams = new URLSearchParams({
        dataset_name,
        connection_name,
        limit: "100",
      });

      const response = await fetch(
        `${API_BASE_URL}/api/get_saved_business_rules?${queryParams}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.message || "Failed to fetch saved business rules"
        );
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch saved business rules");
      }

      const rules = data.rules || [];

      // Save to localStorage automatically when API call succeeds
      if (rules.length > 0) {
        saveSavedRulesToStorage(dataset_name, connection_name, rules);
      }

      return {
        rules,
        fromCache: false,
        dataset_name,
        connection_name,
        total_count: data.total_count || rules.length,
        status_summary: data.status_summary || {},
        created_by_summary: data.created_by_summary || {},
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Update the saveBusinessRules thunk to clear cache after successful save
export const saveBusinessRules = createAsyncThunk(
  "businessRules/saveBusinessRules",
  async (payload, { rejectWithValue, dispatch }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/save_business_rule_sqls`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to save business rules");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to save business rules");
      }

      // Clear cache after successful save so next fetch gets fresh data
      clearSavedRulesFromStorage(payload.dataset_name, payload.connection_name);

      // Auto-refresh the saved rules after successful save
      setTimeout(() => {
        dispatch(
          fetchSavedBusinessRules({
            dataset_name: payload.dataset_name,
            connection_name: payload.connection_name,
            forceRefresh: true,
          })
        );
      }, 100);

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Update the executeBusinessRules thunk to clear cache after execution
export const executeBusinessRules = createAsyncThunk(
  "businessRules/executeBusinessRules",
  async (payload, { rejectWithValue, dispatch }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/execute_business_rules`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to execute business rules");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to execute business rules");
      }

      // Clear cache after execution to get updated status
      clearSavedRulesFromStorage(payload.dataset_name, payload.connection_name);

      // Auto-refresh the saved rules after execution
      setTimeout(() => {
        dispatch(
          fetchSavedBusinessRules({
            dataset_name: payload.dataset_name,
            connection_name: payload.connection_name,
            forceRefresh: true,
          })
        );
      }, 100);

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Update the deleteBusinessRules thunk to clear cache after deletion
export const deleteBusinessRules = createAsyncThunk(
  "businessRules/deleteBusinessRules",
  async (payload, { rejectWithValue, getState, dispatch }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/delete_business_rules`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete business rules");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to delete business rules");
      }

      // Get current dataset info
      const state = getState();
      const selectedDataset = state.businessRules.selectedDataset;

      if (selectedDataset) {
        // Clear cache after deletion
        clearSavedRulesFromStorage(
          selectedDataset.dataset_name,
          selectedDataset.connection_name
        );

        // Auto-refresh the saved rules after deletion
        setTimeout(() => {
          dispatch(
            fetchSavedBusinessRules({
              dataset_name: selectedDataset.dataset_name,
              connection_name: selectedDataset.connection_name,
              forceRefresh: true,
            })
          );
        }, 100);
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const testGeneratedSQL = createAsyncThunk(
  "businessRules/testGeneratedSQL",
  async ({ connection_name, sql_query, generated_id }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/test_generated_sql`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          connection_name,
          sql_query,
          sample_limit: 10,
        }),
      });
      const data = await response.json();
      if (!data.success) {
        return rejectWithValue(data.message || "Failed to test SQL");
      }
      // return generated_id so reducer can map result to the right generated rule
      return { generated_id, result: data };
    } catch (error) {
      return rejectWithValue(error.message || "Network error");
    }
  }
);

export const fetchExecutionDashboard = createAsyncThunk(
  "businessRules/fetchExecutionDashboard",
  async (params = {}, { rejectWithValue }) => {
    try {
      // Build query parameters, handling null values
      const queryParams = new URLSearchParams();

      if (params.dataset_name !== null && params.dataset_name !== undefined) {
        queryParams.append("dataset_name", params.dataset_name);
      }

      if (
        params.connection_name !== null &&
        params.connection_name !== undefined
      ) {
        queryParams.append("connection_name", params.connection_name);
      }

      const url = `/api/get_execution_dashboard${
        queryParams.toString() ? `?${queryParams.toString()}` : ""
      }`;

      const response = await fetch(`${API_BASE_URL}${url}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch dashboard data");
      }

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch dashboard data");
      }

      // FIXED: Deep clone the response to avoid frozen objects
      return JSON.parse(JSON.stringify(data));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const downloadRuleResult = createAsyncThunk(
  "businessRules/downloadRuleResult",
  async ({ rule_id, rule_name }, { rejectWithValue }) => {
    try {
      const url = `${API_BASE_URL}/api/download_rule_result?rule_id=${rule_id}`;
      const response = await fetch(url);
      console.log("Download response:", response);
      if (!response.ok) {
        return rejectWithValue("Download failed or no data found.");
      }
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${rule_name || "rule"}_result.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
      // Save file using file-saver
      // saveAs(blob, `${rule_name || "rule"}_result.csv`);
      return { rule_id, success: true };
    } catch (error) {
      return rejectWithValue(error.message || "Network error");
    }
  }
);
// Add localStorage helper functions for saved rules at the top

// Update the autoGenerateBusinessRules thunk to save to localStorage
export const autoGenerateBusinessRules = createAsyncThunk(
  "businessRules/autoGenerateBusinessRules",
  async ({ dataset_name, connection_name }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/generate_business_rules`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            dataset_name,
            connection_name,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.message || "Failed to auto-generate business rules"
        );
      }

      const data = await response.json();

      const result = {
        generated_rules: data.generated_rules || [],
        metadata_summary: data.metadata_summary || {},
        rule_count: data.rule_count || 0,
        database_type: data.database_type || "",
        connection_name: data.connection_name || "",
        dataset_name: data.dataset_name || "",
      };

      // Save to localStorage automatically when API call succeeds
      if (result.generated_rules.length > 0) {
        saveRulesToStorage(
          dataset_name,
          connection_name,
          result.generated_rules,
          result.metadata_summary,
          {
            rule_count: result.rule_count,
            database_type: result.database_type,
            connection_name: result.connection_name,
            dataset_name: result.dataset_name,
          }
        );
      }

      return result;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Add new thunk to load from localStorage
export const loadAutoGeneratedRulesFromStorage = createAsyncThunk(
  "businessRules/loadAutoGeneratedRulesFromStorage",
  async ({ dataset_name, connection_name }, { rejectWithValue }) => {
    try {
      const storedData = loadRulesFromStorage(dataset_name, connection_name);

      if (storedData) {
        return {
          generated_rules: storedData.rules || [],
          metadata_summary: storedData.metadata || {},
          stats: storedData.stats || {},
        };
      } else {
        return {
          generated_rules: [],
          metadata_summary: {},
          stats: {},
        };
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Add new thunk to clear localStorage
export const clearAutoGeneratedRulesFromStorage = createAsyncThunk(
  "businessRules/clearAutoGeneratedRulesFromStorage",
  async ({ dataset_name, connection_name }, { rejectWithValue }) => {
    try {
      const storageKey = getStorageKey(dataset_name, connection_name);
      localStorage.removeItem(storageKey);
      return { cleared: true };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Add localStorage helper functions for saved rules at the top
const getSavedRulesStorageKey = (datasetName, connectionName) => {
  return `savedBusinessRules_${datasetName}_${connectionName}`;
};

const saveSavedRulesToStorage = (datasetName, connectionName, rules) => {
  try {
    const storageKey = getSavedRulesStorageKey(datasetName, connectionName);
    const dataToStore = {
      rules,
      timestamp: Date.now(),
      version: "1.0",
    };
    localStorage.setItem(storageKey, JSON.stringify(dataToStore));
    console.log(
      `Saved ${rules.length} rules to localStorage for ${datasetName}`
    );
  } catch (error) {
    console.error("Failed to save rules to localStorage:", error);
  }
};

const loadSavedRulesFromStorageHelper = (datasetName, connectionName) => {
  try {
    const storageKey = getSavedRulesStorageKey(datasetName, connectionName);
    const storedData = localStorage.getItem(storageKey);
    if (storedData) {
      const parsedData = JSON.parse(storedData);
      // Check if data is not too old (optional - 1 hour)
      const isDataFresh = Date.now() - parsedData.timestamp < 60 * 60 * 1000;
      if (isDataFresh && parsedData.rules) {
        console.log(
          `Loaded ${parsedData.rules.length} rules from localStorage for ${datasetName}`
        );
        return parsedData.rules;
      }
    }
    return null;
  } catch (error) {
    console.error("Failed to load rules from localStorage:", error);
    return null;
  }
};

const clearSavedRulesFromStorage = (datasetName, connectionName) => {
  try {
    const storageKey = getSavedRulesStorageKey(datasetName, connectionName);
    localStorage.removeItem(storageKey);
    console.log(`Cleared cached rules for ${datasetName}`);
  } catch (error) {
    console.error("Failed to clear rules from localStorage:", error);
  }
};

const getStorageKey = (datasetName, connectionName) => {
  return `autoGeneratedRules_${datasetName}_${connectionName}`;
};

const saveRulesToStorage = (
  datasetName,
  connectionName,
  rules,
  metadata,
  stats
) => {
  try {
    const storageKey = getStorageKey(datasetName, connectionName);
    const dataToStore = {
      rules,
      metadata,
      stats,
      timestamp: Date.now(),
      version: "1.0",
    };
    localStorage.setItem(storageKey, JSON.stringify(dataToStore));
  } catch (error) {
    console.error("Failed to save rules to localStorage:", error);
  }
};

const loadRulesFromStorage = (datasetName, connectionName) => {
  try {
    const storageKey = getStorageKey(datasetName, connectionName);
    const storedData = localStorage.getItem(storageKey);
    if (storedData) {
      const parsedData = JSON.parse(storedData);
      // Check if data is not too old (optional - 24 hours)
      const isDataFresh =
        Date.now() - parsedData.timestamp < 24 * 60 * 60 * 1000;
      if (isDataFresh && parsedData.rules) {
        return parsedData;
      }
    }
    return null;
  } catch (error) {
    console.error("Failed to load rules from localStorage:", error);
    return null;
  }
};

function getDatasetsFromLocalStorage() {
  try {
    const data = localStorage.getItem("cachedDatasets");
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function setDatasetsToLocalStorage(datasets) {
  try {
    localStorage.setItem("cachedDatasets", JSON.stringify(datasets));
  } catch {}
}

export const fetchRuleExecutionCounts = createAsyncThunk(
  "businessRules/fetchRuleExecutionCounts",
  async (params = {}, { rejectWithValue }) => {
    try {
      // Build query parameters
      const queryParams = new URLSearchParams();

      if (params.dataset_name) {
        queryParams.append("dataset_name", params.dataset_name);
      }

      if (params.rule_id) {
        queryParams.append("rule_id", params.rule_id);
      }

      if (params.group_by) {
        queryParams.append("group_by", params.group_by);
      }

      const url = `/api/get_rule_execution_counts${
        queryParams.toString() ? `?${queryParams.toString()}` : ""
      }`;

      const response = await fetch(`${API_BASE_URL}${url}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch rule execution counts"
        );
      }

      if (!data.success) {
        throw new Error(
          data.message || "Failed to fetch rule execution counts"
        );
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  // Datasets
  datasets: [],
  selectedDataset: null,
  datasetsLoading: false,
  datasetsError: null,

  // Auto-Generated Rules (NEW)
  autoGeneratedRules: [],
  autoGenerateLoading: false,
  autoGenerateError: null,
  autoGenerateMetadata: null, // NEW: to store metadata_summary
  autoGenerateStats: null,

  // Manual Generated Rules
  generatedRules: [],
  generateLoading: false,
  generateError: null,

  // Saved Rules (Manual)
  savedRules: [],
  savedRulesLoading: false,
  savedRulesError: null,
  totalSavedRules: 0,
  statusSummary: {},

  // Save Rules
  saveLoading: false,
  saveError: null,
  saveResult: null,

  // UI State
  selectedRuleIds: [],
  selectedAutoRuleIds: [], // NEW: for auto-generated rules
  activeTab: "all", // NEW: "generative" or "manual"
  filters: {
    search: "",
    status: "all",
    ruleName: "",
  },
  pagination: {
    limit: 50,
    offset: 0,
    hasMore: false,
  },

  // Modal State
  showCreateModal: false,
  newRules: [""],

  // Delete state
  deleteLoading: false,
  deleteError: null,

  // Test SQL state
  testLoadingById: {},
  testResultsById: {},
  testErrorsById: {},

  executeLoading: false,
  executeError: null,
  executeResult: null,

  // dashboard
  dashboard: null,
  dashboardLoading: false,
  dashboardError: null,
  dashboardStats: {
    running: 0,
    completed: 0,
    failed: 0,
    pending: 0,
    total: 0,
  },

  downloadLoading: false,
  downloadError: null,
  lastDownloadedRuleId: null,
  // NEW: Rule execution counts state
  executionCounts: null,
  executionCountsLoading: false,
  executionCountsError: null,
};

const businessRulesSlice = createSlice({
  name: "businessRules",
  initialState,
  reducers: {
    clearExecutionCounts: (state) => {
      state.executionCounts = null;
      state.executionCountsError = null;
    },
    // Dataset actions
    setSelectedDataset: (state, action) => {
      state.selectedDataset = action.payload;
      // Reset other state when dataset changes
      state.savedRules = [];
      state.generatedRules = [];
      state.autoGeneratedRules = [];
      state.selectedRuleIds = [];
      state.selectedAutoRuleIds = [];
    },
    forceRefreshSavedRules: (state) => {
      state.savedRulesLoading = true;
    },

    // NEW: Tab management
    setActiveTab: (state, action) => {
      const allowedTabs = ["all", "generative", "manual"];
      if (allowedTabs.includes(action.payload)) {
        state.activeTab = action.payload;
      }
    },

    // NEW: Auto-generated rule selection
    toggleAutoRuleSelection: (state, action) => {
      const ruleId = action.payload;
      const index = state.selectedAutoRuleIds.indexOf(ruleId);

      if (index > -1) {
        state.selectedAutoRuleIds.splice(index, 1);
      } else {
        state.selectedAutoRuleIds.push(ruleId);
      }
    },

    selectAllAutoRules: (state, action) => {
      const allRuleIds =
        action.payload ||
        state.autoGeneratedRules.map((_, idx) => `auto_${idx}`);
      state.selectedAutoRuleIds = [...allRuleIds];
    },

    clearAutoRuleSelection: (state) => {
      state.selectedAutoRuleIds = [];
    },

    // Existing rule selection actions
    toggleRuleSelection: (state, action) => {
      const ruleId = action.payload;
      const index = state.selectedRuleIds.indexOf(ruleId);

      if (index > -1) {
        state.selectedRuleIds.splice(index, 1);
      } else {
        state.selectedRuleIds.push(ruleId);
      }
    },

    selectAllRules: (state, action) => {
      const allRuleIds =
        action.payload || state.savedRules.map((rule) => rule.id);
      state.selectedRuleIds = [...allRuleIds];
    },

    clearRuleSelection: (state) => {
      state.selectedRuleIds = [];
    },

    // Filter actions remain the same...
    setSearchFilter: (state, action) => {
      state.filters.search = action.payload;
    },

    setStatusFilter: (state, action) => {
      state.filters.status = action.payload;
    },

    setRuleNameFilter: (state, action) => {
      state.filters.ruleName = action.payload;
    },

    // Modal actions remain the same...
    setShowCreateModal: (state, action) => {
      state.showCreateModal = action.payload;
      if (!action.payload) {
        state.newRules = [""];
        state.generatedRules = [];
        state.generateError = null;
      }
    },

    setNewRules: (state, action) => {
      state.newRules = action.payload;
    },

    addNewRuleInput: (state) => {
      state.newRules.push("");
    },

    updateRuleInput: (state, action) => {
      const { index, value } = action.payload;
      state.newRules[index] = value;
    },

    removeRuleInput: (state, action) => {
      const index = action.payload;
      if (state.newRules.length > 1) {
        state.newRules.splice(index, 1);
      }
    },

    // Clear actions
    clearGeneratedRules: (state) => {
      state.generatedRules = [];
      state.generateError = null;
    },

    clearAutoGeneratedRules: (state) => {
      state.autoGeneratedRules = [];
      state.autoGenerateError = null;
      state.selectedAutoRuleIds = [];
    },

    clearSaveResult: (state) => {
      state.saveResult = null;
      state.saveError = null;
    },

    clearErrors: (state) => {
      state.datasetsError = null;
      state.generateError = null;
      state.autoGenerateError = null;
      state.savedRulesError = null;
      state.saveError = null;
    },
    clearTestResults: (state) => {
      state.testLoadingById = {};
      state.testResultsById = {};
      state.testErrorsById = {};
    },
  },
  extraReducers: (builder) => {
    // Fetch Datasets
    builder
      .addCase(fetchDatasets.pending, (state) => {
        state.datasetsLoading = true;
        state.datasetsError = null;
      })
      .addCase(fetchDatasets.fulfilled, (state, action) => {
        state.datasetsLoading = false;
        state.datasets = action.payload;
      })
      .addCase(fetchDatasets.rejected, (state, action) => {
        state.datasetsLoading = false;
        state.datasetsError = action.payload;
      });

    // Generate Business Rules
    builder
      .addCase(generateBusinessRules.pending, (state) => {
        state.generateLoading = true;
        state.generateError = null;
      })
      .addCase(generateBusinessRules.fulfilled, (state, action) => {
        state.generateLoading = false;
        // Append new generated rules to the existing list (do not clear)
        const incoming =
          (action.payload &&
            (action.payload.generated_sqls ||
              action.payload.generated_rules ||
              action.payload.rules)) ||
          [];
        // Append and deduplicate by sql_query + rule_name
        const combined = [...(state.generatedRules || []), ...incoming];
        const seen = new Set();
        const merged = [];
        for (const r of combined) {
          const key = (
            (r.sql_query || "") +
            "|" +
            (r.rule_name || "")
          ).toString();
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(r);
          }
        }
        state.generatedRules = merged;
        state.generateError = null;

        // state.generateLoading = false;
        // state.generatedRules = action.payload.generated_sqls || [];
        // state.generateError = null;

        // Close modal after successful generation
        // state.showCreateModal = false

        // Clear the rule inputs after successful generation
        // state.newRules = [""];
      })
      .addCase(generateBusinessRules.rejected, (state, action) => {
        state.generateLoading = false;
        state.generateError = action.payload;
      });

    // Save Business Rules
    builder
      .addCase(saveBusinessRules.pending, (state) => {
        state.saveLoading = true;
        state.saveError = null;
      })
      .addCase(saveBusinessRules.fulfilled, (state, action) => {
        state.saveLoading = false;
        state.saveResult = action.payload;
        // set the modal

        // Clear generated rules after saving (they become saved rules)
        if (action.payload.save_mode === "selected") {
          // Clear generated rules that were saved
          const savedGeneratedRuleNames =
            action.payload.saved_rules?.map((r) => r.rule_name) || [];
          state.generatedRules = state.generatedRules.filter(
            (rule) => !savedGeneratedRuleNames.includes(rule.rule_name)
          );
        }

        // Clear selection after saving
        state.selectedRuleIds = [];
      })
      .addCase(saveBusinessRules.rejected, (state, action) => {
        state.saveLoading = false;
        state.saveError = action.payload;
      });

    builder
      .addCase(fetchSavedBusinessRules.pending, (state) => {
        state.savedRulesLoading = true;
        state.savedRulesError = null;
      })
      .addCase(fetchSavedBusinessRules.fulfilled, (state, action) => {
        state.savedRulesLoading = false;
        state.savedRules = action.payload.rules || [];
        state.savedRulesError = null;
        state.savedRulesFromCache = action.payload.fromCache || false;
        state.savedRulesTotalCount = action.payload.total_count || 0;
        state.savedRulesStatusSummary = action.payload.status_summary || {};
        state.savedRulesCreatedBySummary =
          action.payload.created_by_summary || {};
      })
      .addCase(fetchSavedBusinessRules.rejected, (state, action) => {
        state.savedRulesLoading = false;
        state.savedRulesError = action.payload;
        state.savedRulesFromCache = false;
      })

      // Load saved rules from localStorage
      .addCase(loadSavedRulesFromStorage.pending, (state) => {
        state.savedRulesLoading = true;
      })
      .addCase(loadSavedRulesFromStorage.fulfilled, (state, action) => {
        state.savedRulesLoading = false;
        state.savedRules = action.payload.rules || [];
        state.savedRulesError = null;
        state.savedRulesFromCache = action.payload.fromCache || false;
      })
      .addCase(loadSavedRulesFromStorage.rejected, (state, action) => {
        state.savedRulesLoading = false;
        state.savedRulesError = action.payload;
        state.savedRulesFromCache = false;
      })

      // Clear saved rules cache
      .addCase(clearSavedRulesCache.fulfilled, (state) => {
        // Optionally clear the state as well
        state.savedRules = [];
        state.savedRulesFromCache = false;
      });

    // Delete Business Rules
    builder
      .addCase(deleteBusinessRules.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = null;
      })
      .addCase(deleteBusinessRules.fulfilled, (state, action) => {
        state.deleteLoading = false;
        const deletedIds = action.payload.deleted_rule_ids || [];
        if (deletedIds.length > 0) {
          state.savedRules = state.savedRules.filter(
            (r) => !deletedIds.includes(r.id)
          );
        }
        // Clear selection
        state.selectedRuleIds = [];
      })
      .addCase(deleteBusinessRules.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = action.payload || action.error?.message;
      });

    // Test Generated SQL
    builder
      .addCase(testGeneratedSQL.pending, (state, action) => {
        const generated_id = action.meta.arg.generated_id;
        state.testLoadingById[generated_id] = true;
        delete state.testErrorsById[generated_id];
        delete state.testResultsById[generated_id];
      })
      .addCase(testGeneratedSQL.fulfilled, (state, action) => {
        const generated_id = action.payload.generated_id;
        state.testLoadingById[generated_id] = false;
        state.testResultsById[generated_id] = action.payload.result;
      })
      .addCase(testGeneratedSQL.rejected, (state, action) => {
        const generated_id = action.meta.arg.generated_id;
        state.testLoadingById[generated_id] = false;
        state.testErrorsById[generated_id] =
          action.payload || action.error?.message;
      });

    builder
      .addCase(executeBusinessRules.pending, (state) => {
        state.executeLoading = true;
        state.executeError = null;
        state.executeResult = null;
      })
      .addCase(executeBusinessRules.fulfilled, (state, action) => {
        state.executeLoading = false;
        state.executeResult = action.payload;
      })
      .addCase(executeBusinessRules.rejected, (state, action) => {
        state.executeLoading = false;
        state.executeError = action.payload;
      });
    // Execution Dashboard

    builder
      .addCase(fetchRuleExecutionCounts.pending, (state) => {
        state.executionCountsLoading = true;
        state.executionCountsError = null;
      })
      .addCase(fetchRuleExecutionCounts.fulfilled, (state, action) => {
        state.executionCountsLoading = false;
        state.executionCounts = action.payload;
      })
      .addCase(fetchRuleExecutionCounts.rejected, (state, action) => {
        state.executionCountsLoading = false;
        state.executionCountsError = action.payload;
      });

    builder
      .addCase(fetchExecutionDashboard.pending, (state) => {
        state.dashboardLoading = true;
        state.dashboardError = null;
      })
      .addCase(fetchExecutionDashboard.fulfilled, (state, action) => {
        state.dashboardLoading = false;
        // Store the complete response data with deep cloning to avoid frozen objects
        state.dashboard = JSON.parse(JSON.stringify(action.payload));

        // FIXED: Calculate stats from actual rules data instead of potentially incorrect status_counts
        const allRulesData = action.payload?.all_rules_by_dataset || {};

        let stats = {
          running: 0,
          completed: 0,
          failed: 0,
          pending: 0,
          not_started: 0,
          total: 0,
        };

        // Calculate stats from actual rules data
        Object.values(allRulesData).forEach((dataset) => {
          const rules = dataset.rules || [];
          rules.forEach((rule) => {
            stats.total++;
            const status = rule.status || "not_started";

            if (status === "completed") {
              stats.completed++;
            } else if (status === "failed") {
              stats.failed++;
            } else if (status === "running") {
              stats.running++;
            } else if (status === "pending") {
              stats.pending++;
            } else if (status === "not started" || status === "not_started") {
              stats.not_started++;
            }
          });
        });

        state.dashboardStats = stats;
      })
      .addCase(fetchExecutionDashboard.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.dashboardError = action.payload;
      });

    builder
      .addCase(downloadRuleResult.pending, (state) => {
        state.downloadLoading = true;
        state.downloadError = null;
        state.lastDownloadedRuleId = null;
      })
      .addCase(downloadRuleResult.fulfilled, (state, action) => {
        state.downloadLoading = false;
        state.lastDownloadedRuleId = action.payload.rule_id;
      })
      .addCase(downloadRuleResult.rejected, (state, action) => {
        state.downloadLoading = false;
        state.downloadError = action.payload;
      });

    builder
      .addCase(autoGenerateBusinessRules.pending, (state) => {
        state.autoGenerateLoading = true;
        state.autoGenerateError = null;
        // Clear test results when starting auto-generation
        state.testLoadingById = {};
        state.testResultsById = {};
        state.testErrorsById = {};
      })
      .addCase(autoGenerateBusinessRules.fulfilled, (state, action) => {
        state.autoGenerateLoading = false;
        state.autoGeneratedRules = action.payload.generated_rules || [];
        state.autoGenerateMetadata = action.payload.metadata_summary || {};
        state.autoGenerateStats = {
          rule_count: action.payload.rule_count || 0,
          database_type: action.payload.database_type || "",
          connection_name: action.payload.connection_name || "",
          dataset_name: action.payload.dataset_name || "",
        };
        state.autoGenerateError = null;
        state.selectedAutoRuleIds = [];
        // Ensure test results are cleared after successful generation
        state.testLoadingById = {};
        state.testResultsById = {};
        state.testErrorsById = {};
      })
      .addCase(autoGenerateBusinessRules.rejected, (state, action) => {
        state.autoGenerateLoading = false;
        state.autoGenerateError = action.payload;
        // Clear test results even on error
        state.testLoadingById = {};
        state.testResultsById = {};
        state.testErrorsById = {};
      })

      // Load from localStorage - UPDATED to clear test results
      .addCase(loadAutoGeneratedRulesFromStorage.pending, (state) => {
        state.autoGenerateLoading = true;
        // Clear test results when loading from storage
        state.testLoadingById = {};
        state.testResultsById = {};
        state.testErrorsById = {};
      })
      .addCase(loadAutoGeneratedRulesFromStorage.fulfilled, (state, action) => {
        state.autoGenerateLoading = false;
        state.autoGeneratedRules = action.payload.generated_rules || [];
        state.autoGenerateMetadata = action.payload.metadata_summary || {};
        state.autoGenerateStats = action.payload.stats || {};
        state.selectedAutoRuleIds = [];
        // Ensure test results are cleared
        state.testLoadingById = {};
        state.testResultsById = {};
        state.testErrorsById = {};
      })

      // Clear from localStorage - UPDATED to clear test results
      .addCase(clearAutoGeneratedRulesFromStorage.fulfilled, (state) => {
        state.autoGeneratedRules = [];
        state.autoGenerateMetadata = null;
        state.autoGenerateStats = null;
        state.selectedAutoRuleIds = [];
        // Clear test results when clearing cache
        state.testLoadingById = {};
        state.testResultsById = {};
        state.testErrorsById = {};
      });
  },
});

export const {
  setSelectedDataset,
  setActiveTab,
  toggleAutoRuleSelection,
  selectAllAutoRules,
  clearAutoRuleSelection,
  toggleRuleSelection,
  selectAllRules,
  clearRuleSelection,
  setSearchFilter,
  setStatusFilter,
  setRuleNameFilter,
  setShowCreateModal,
  setNewRules,
  addNewRuleInput,
  updateRuleInput,
  removeRuleInput,
  clearGeneratedRules,
  clearAutoGeneratedRules,
  clearSaveResult,
  clearErrors,
  clearTestResults,
  forceRefreshSavedRules,
  clearExecutionCounts,
} = businessRulesSlice.actions;

export default businessRulesSlice.reducer;

// Selectors

export const selectActiveTab = (state) => state.businessRules.activeTab;
export const selectAutoGeneratedRules = (state) =>
  state.businessRules.autoGeneratedRules;
export const selectAutoGenerateLoading = (state) =>
  state.businessRules.autoGenerateLoading;
export const selectAutoGenerateError = (state) =>
  state.businessRules.autoGenerateError;
export const selectSelectedAutoRuleIds = (state) =>
  state.businessRules.selectedAutoRuleIds;

export const selectDatasets = (state) => state.businessRules.datasets;
export const selectSelectedDataset = (state) =>
  state.businessRules.selectedDataset;
export const selectDatasetsLoading = (state) =>
  state.businessRules.datasetsLoading;
export const selectDatasetsError = (state) => state.businessRules.datasetsError;

export const selectGeneratedRules = (state) =>
  state.businessRules.generatedRules;
export const selectGenerateLoading = (state) =>
  state.businessRules.generateLoading;
export const selectGenerateError = (state) => state.businessRules.generateError;
// NEW: Execution counts selectors
export const selectExecutionCounts = (state) =>
  state.businessRules.executionCounts;
export const selectExecutionCountsLoading = (state) =>
  state.businessRules.executionCountsLoading;
export const selectExecutionCountsError = (state) =>
  state.businessRules.executionCountsError;
export const selectSavedRules = (state) => state.businessRules.savedRules;
export const selectSavedRulesLoading = (state) =>
  state.businessRules.savedRulesLoading;
export const selectSavedRulesError = (state) =>
  state.businessRules.savedRulesError;
export const selectTotalSavedRules = (state) =>
  state.businessRules.totalSavedRules;
export const selectStatusSummary = (state) => state.businessRules.statusSummary;

export const selectSaveLoading = (state) => state.businessRules.saveLoading;
export const selectSaveError = (state) => state.businessRules.saveError;
export const selectSaveResult = (state) => state.businessRules.saveResult;

export const selectSelectedRuleIds = (state) =>
  state.businessRules.selectedRuleIds;
export const selectFilters = (state) => state.businessRules.filters;
export const selectPagination = (state) => state.businessRules.pagination;

export const selectShowCreateModal = (state) =>
  state.businessRules.showCreateModal;
export const selectNewRules = (state) => state.businessRules.newRules;

// Filtered rules selector
export const selectFilteredRules = (state) => {
  const { savedRules, filters } = state.businessRules;
  const { search, status } = filters;

  return savedRules.filter((rule) => {
    const matchesSearch =
      search === "" ||
      rule.rule_name.toLowerCase().includes(search.toLowerCase()) ||
      rule.business_rule.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = status === "all" || rule.status === status;

    return matchesSearch && matchesStatus;
  });
};

export const selectDeleteLoading = (state) => state.businessRules.deleteLoading;
export const selectDeleteError = (state) => state.businessRules.deleteError;

// New selectors for test SQL
export const selectTestLoadingById = (state) =>
  state.businessRules.testLoadingById;
export const selectTestResultsById = (state) =>
  state.businessRules.testResultsById;
export const selectTestErrorsById = (state) =>
  state.businessRules.testErrorsById;

export const selectExecuteLoading = (state) =>
  state.businessRules.executeLoading;
export const selectExecuteError = (state) => state.businessRules.executeError;
export const selectExecuteResult = (state) => state.businessRules.executeResult;
export const selectDashboard = (state) => state.businessRules.dashboard;
export const selectDashboardLoading = (state) =>
  state.businessRules.dashboardLoading;
export const selectDashboardError = (state) =>
  state.businessRules.dashboardError;
export const selectDashboardStats = (state) =>
  state.businessRules.dashboardStats;
export const selectDownloadLoading = (state) =>
  state.businessRules.downloadLoading;
export const selectDownloadError = (state) => state.businessRules.downloadError;
export const selectLastDownloadedRuleId = (state) =>
  state.businessRules.lastDownloadedRuleId;
export const selectAutoGenerateMetadata = (state) =>
  state.businessRules.autoGenerateMetadata;
export const selectAutoGenerateStats = (state) =>
  state.businessRules.autoGenerateStats;
export const selectSavedRulesFromCache = (state) =>
  state.businessRules.savedRulesFromCache;
export const selectSavedRulesTotalCount = (state) =>
  state.businessRules.savedRulesTotalCount;
export const selectSavedRulesStatusSummary = (state) =>
  state.businessRules.savedRulesStatusSummary;
export const selectSavedRulesCreatedBySummary = (state) =>
  state.businessRules.savedRulesCreatedBySummary;
