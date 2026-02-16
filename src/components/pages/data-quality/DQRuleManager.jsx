"use client";

import React, { useState, useEffect } from 'react';
import { HiPlus, HiTrash, HiXMark } from 'react-icons/hi2';
import { MdSave } from 'react-icons/md';
import toast from 'react-hot-toast';
import DQFrameworkService from './dqFrameworkService';
import { useDataQuality } from '@/app/(authenticated)/modules/data-quality/contexts/DataQualityContext';

const DQRuleManager = () => {
  const { selectedTable, selectedConnection } = useDataQuality();
  
  // Data quality aspects/dimensions for dropdowns
  const dataQualityAspects = [
    { value: 'accuracy', label: 'Accuracy' },
    { value: 'completeness', label: 'Completeness' },
    { value: 'consistency', label: 'Consistency' },
    { value: 'uniqueness', label: 'Uniqueness' },
    { value: 'validity', label: 'Validity' }
  ];
  
  // State management
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Form state for new rule
  const [ruleForm, setRuleForm] = useState({
    Rule_Type_Id: 1,
    Rule_Name: '',
    Rule_Category: 'accuracy',
    Rule_Group: 'accuracy',
    Object_Name: '',
    Column_Name: '',
    Object_Column_Id: 0,
    Custom_Error_Message: '',
    Created_Date: '',
    Modified_Date: '',
    Rule_Code: '',
    Is_Active_Flag: 1
  });

  // Set default values when table/connection changes
  useEffect(() => {
    if (selectedTable && selectedConnection) {
      setRuleForm(prev => ({
        ...prev,
        Object_Name: selectedTable
      }));
      // Load existing rules for this table
      loadRules();
    }
  }, [selectedTable, selectedConnection]);

  /**
   * Load existing rules from backend
   */
  const loadRules = async () => {
    if (!selectedTable) return;
    
    setLoading(true);
    try {
      const data = await DQFrameworkService.getRules(selectedTable);
      setRules(data.rules || []);
      toast.success(`Loaded ${data.count || 0} existing rules`);
    } catch (error) {
      console.error('Error loading rules:', error);
      toast.error('Failed to load existing rules');
    } finally {
      setLoading(false);
    }
  };

    /**
   * Handle input changes with validation
   */
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    let finalValue = type === 'checkbox' ? (checked ? 1 : 0) : value;
    
    // Convert string numbers to actual numbers for numeric fields
    if (name === 'Object_Column_Id' || name === 'Rule_Type_Id') {
      finalValue = value === '' ? 0 : parseInt(value, 10) || 0;
    }
    
    setRuleForm(prev => {
      const updated = { ...prev, [name]: finalValue };
      
      // Auto-sync Rule Group with Rule Category
      if (name === 'Rule_Category') {
        updated.Rule_Group = finalValue; // Set Rule_Group to the same value as Rule_Category
      }
      
      return updated;
    });
  };

  /**
   * Get field error message for real-time validation
   */
  const getFieldError = (field) => {
    const rule = { ...ruleForm };
    const errors = validateRule(rule);
    return errors.find(error => error.toLowerCase().includes(field.toLowerCase().replace('_', ' ')));
  };

  /**
   * Open add rule modal
   */
  const handleAddRule = () => {
    const currentDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    setRuleForm({
      Rule_Type_Id: 1,
      Rule_Name: '',
      Rule_Category: 'accuracy',
      Rule_Group: 'accuracy',
      Object_Name: selectedTable || '',
      Column_Name: '',
      Object_Column_Id: 0,
      Custom_Error_Message: '',
      Created_Date: currentDate,
      Modified_Date: currentDate,
      Rule_Code: '',
      Is_Active_Flag: 1
    });
    setShowAddModal(true);
  };

  /**
   * Validate rule data before sending to backend
   */
  const validateRule = (rule) => {
    const errors = [];
    
    // Required fields validation (matching backend REQUIRED_FIELDS)
    if (!rule.Rule_Name?.trim()) {
      errors.push('Rule Name is required');
    }
    
    if (!rule.Rule_Category?.trim()) {
      errors.push('Rule Category is required');
    }
    
    if (!rule.Rule_Group?.trim()) {
      errors.push('Rule Group is required');
    }
    
    if (!rule.Object_Name?.trim()) {
      errors.push('Object Name is required');
    }
    
    if (rule.Object_Column_Id === undefined || rule.Object_Column_Id === null) {
      errors.push('Object Column ID is required');
    }
    
    if (!rule.Created_Date?.trim()) {
      errors.push('Created Date is required');
    }
    
    if (!rule.Modified_Date?.trim()) {
      errors.push('Modified Date is required');
    }
    
    if (rule.Is_Active_Flag === undefined || rule.Is_Active_Flag === null) {
      errors.push('Active Flag is required');
    }
    
    if (rule.Rule_Type_Id === undefined || rule.Rule_Type_Id === null) {
      errors.push('Rule Type ID is required');
    }
    
    // Additional business logic validation
    if (rule.Rule_Name && rule.Rule_Name.trim().length < 3) {
      errors.push('Rule Name must be at least 3 characters long');
    }
    
    if (rule.Rule_Name && !/^[a-zA-Z0-9_\-\s]+$/.test(rule.Rule_Name.trim())) {
      errors.push('Rule Name can only contain letters, numbers, spaces, hyphens, and underscores');
    }
    
    return errors;
  };

  /**
   * Save rule
   */
  const handleSaveRule = async () => {
    // Automatically set required dates
    const currentDate = new Date().toISOString();
    const ruleWithDates = {
      ...ruleForm,
      Created_Date: ruleForm.Created_Date || currentDate,
      Modified_Date: currentDate
    };

    // Frontend validation
    const validationErrors = validateRule(ruleWithDates);
    if (validationErrors.length > 0) {
      toast.error(validationErrors[0]); // Show first error
      return;
    }

    // Check for duplicate rule names in local state
    const isDuplicate = rules.some(rule => 
      rule.Rule_Name.toLowerCase().trim() === ruleWithDates.Rule_Name.toLowerCase().trim() &&
      rule.Object_Name === ruleWithDates.Object_Name &&
      rule.Column_Name === ruleWithDates.Column_Name
    );

    if (isDuplicate) {
      toast.error('A rule with this name already exists for this table/column combination');
      return;
    }

    setSaving(true);
    try {
      // Prepare rule for backend (remove temporary id if exists)
      const { id, ...ruleToSave } = ruleWithDates;

      // Ensure all required fields are properly set with defaults
      const completeRule = {
        ...ruleToSave,
        Rule_Type_Id: ruleToSave.Rule_Type_Id || 1,
        Object_Column_Id: ruleToSave.Object_Column_Id || 0,
        Column_Name: ruleToSave.Column_Name || '',
        Custom_Error_Message: ruleToSave.Custom_Error_Message || '',
        Rule_Code: ruleToSave.Rule_Code || '',
        Is_Active_Flag: ruleToSave.Is_Active_Flag !== undefined ? ruleToSave.Is_Active_Flag : 1
      };

      // Save individual rule to backend immediately
      const result = await DQFrameworkService.addSingleRule(completeRule);
      
      // Add new rule to local state with a temporary ID for display
      const newRule = {
        ...ruleWithDates,
        id: Date.now(), // Temporary ID for display
      };
      setRules(prev => [...prev, newRule]);
      setShowAddModal(false);
      toast.success(result.message || 'Rule saved successfully');
    } catch (error) {
      console.error('Error saving rule:', error);
      let errorMessage = 'Failed to save rule';
      
      // Handle different types of backend errors
      if (error.response?.status === 400) {
        // Validation errors from backend
        errorMessage = error.response.data?.error || 'Invalid rule data';
        if (error.response.data?.details) {
          // If backend provides detailed validation errors, show the first one
          const details = error.response.data.details;
          if (Array.isArray(details) && details.length > 0) {
            errorMessage = details[0];
          } else if (typeof details === 'string') {
            errorMessage = details;
          }
        }
      } else if (error.response?.status === 409) {
        // Duplicate rule error
        errorMessage = error.response.data?.error || 'Duplicate rule detected';
      } else if (error.response?.status === 500) {
        // Server errors
        errorMessage = 'Server error occurred. Please try again later.';
      } else if (error.response?.data?.error) {
        // Generic backend error
        errorMessage = error.response.data.error;
      } else if (error.message) {
        // Network or other errors
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  /**
   * Delete rule
   */
  const handleDeleteRule = (ruleId) => {
    setRules(prev => prev.filter(rule => rule.id !== ruleId));
    toast.success('Rule removed from list');
  };

  /**
   * Close modal
   */
  const handleCloseModal = () => {
    setShowAddModal(false);
  };

  return (
    <>
      <div className="mt-1 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
      
<h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-4">
  DQ Rules Framework
</h1>

          <p className="text-sm text-gray-400 mt-0 mb-0">
            Add structured data quality rules for your selected tables.
          </p>
        </div>
        {/* Non-editable summary bar (top right) */}
        <div className="flex flex-col items-end mt-4 sm:mt-0">
          <div className="mb-2">
            <div className="px-4 py-2 bg-blue-900 rounded-lg flex flex-col sm:flex-row sm:items-center gap-2">
              <div>
                <span className="text-sm font-medium text-white">Selected Table: </span>
                <span className="text-lg font-bold text-white">{selectedTable || 'No table selected'}</span>
              </div>
              {selectedConnection && (
                <div>
                  <span className="text-sm font-medium text-white">Connection: </span>
                  <span className="text-sm font-semibold text-white">{selectedConnection}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold text-gray-900">Rules ({rules.length})</h2>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleAddRule}
            className="px-6 py-2 bg-blue-900 hover:bg-blue-950 text-white rounded-lg font-semibold shadow"
          >
            Add Rule
          </button>
        </div>
      </div>

      {/* Loading Spinner */}
      {loading && (
        <div className="mb-6 flex justify-center items-center py-12">
          <div className="flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
            <p className="text-gray-600 font-medium">Loading rules...</p>
          </div>
        </div>
      )}

      {/* Rules Table */}
      {!loading && (
        <div className="bg-white rounded-lg shadow">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-blue-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Rule Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Object/Column</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Error Message</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {rules.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                      No rules created yet. Click "Add Rule" to get started.
                    </td>
                  </tr>
                ) : (
                  rules.map((rule) => (
                    <tr key={rule.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold text-gray-900">{rule.Rule_Name}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          rule.Rule_Category === 'accuracy' ? 'bg-blue-100 text-blue-800' :
                          rule.Rule_Category === 'completeness' ? 'bg-green-100 text-green-800' :
                          rule.Rule_Category === 'consistency' ? 'bg-yellow-100 text-yellow-800' :
                          rule.Rule_Category === 'uniqueness' ? 'bg-purple-100 text-purple-800' :
                          rule.Rule_Category === 'validity' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {rule.Rule_Category.charAt(0).toUpperCase() + rule.Rule_Category.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        <div>{rule.Object_Name}</div>
                        {rule.Column_Name && (
                          <div className="text-gray-500">{rule.Column_Name}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{rule.Custom_Error_Message}</td>
                      <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                        <button
                          onClick={() => handleDeleteRule(rule.id)}
                          className="text-red-600 hover:text-red-900 inline-flex items-center"
                        >
                          <HiTrash className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Rule Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Add New Rule</h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <HiXMark className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rule Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="Rule_Name"
                  value={ruleForm.Rule_Name}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-blue-900 focus:border-blue-900 ${
                    getFieldError('Rule_Name') ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., valid_phone_length"
                />
                {getFieldError('Rule_Name') && (
                  <p className="mt-1 text-xs text-red-500">{getFieldError('Rule_Name')}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rule Category <span className="text-red-500">*</span>
                </label>
                <select
                  name="Rule_Category"
                  value={ruleForm.Rule_Category}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-blue-900 focus:border-blue-900 bg-white ${
                    getFieldError('Rule_Category') ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  {dataQualityAspects.map((aspect) => (
                    <option key={aspect.value} value={aspect.value}>
                      {aspect.label}
                    </option>
                  ))}
                </select>
                {getFieldError('Rule_Category') && (
                  <p className="mt-1 text-xs text-red-500">{getFieldError('Rule_Category')}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rule Group <span className="text-red-500">*</span>
                </label>
                <select
                  name="Rule_Group"
                  value={ruleForm.Rule_Group}
                  onChange={handleInputChange}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-900 focus:border-blue-900 bg-gray-100 text-gray-600 cursor-not-allowed"
                >
                  {dataQualityAspects.map((aspect) => (
                    <option key={aspect.value} value={aspect.value}>
                      {aspect.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Automatically matches Rule Category</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Object Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="Object_Name"
                  value={ruleForm.Object_Name}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-blue-900 focus:border-blue-900 ${
                    getFieldError('Object_Name') ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Table name"
                />
                {getFieldError('Object_Name') && (
                  <p className="mt-1 text-xs text-red-500">{getFieldError('Object_Name')}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Column Name
                </label>
                <input
                  type="text"
                  name="Column_Name"
                  value={ruleForm.Column_Name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-900 focus:border-blue-900"
                  placeholder="e.g., PHONE"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Object Column ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="Object_Column_Id"
                  value={ruleForm.Object_Column_Id}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-blue-900 focus:border-blue-900 ${
                    getFieldError('Object_Column_Id') ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                />
                {getFieldError('Object_Column_Id') && (
                  <p className="mt-1 text-xs text-red-500">{getFieldError('Object_Column_Id')}</p>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Custom Error Message
              </label>
              <textarea
                name="Custom_Error_Message"
                value={ruleForm.Custom_Error_Message}
                onChange={handleInputChange}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-900 focus:border-blue-900"
                placeholder="e.g., PHONE should be a 10-digit number."
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rule Code
              </label>
              <textarea
                name="Rule_Code"
                value={ruleForm.Rule_Code}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-900 focus:border-blue-900"
                placeholder="SQL rule code..."
              />
            </div>

            <div className="mb-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="Is_Active_Flag"
                  checked={ruleForm.Is_Active_Flag === 1}
                  onChange={handleInputChange}
                  className="rounded border-gray-300 text-blue-900 focus:ring-blue-900"
                />
                <span className="ml-2 text-sm text-gray-700">Active rule</span>
              </label>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRule}
                disabled={saving}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-950 text-white rounded-lg font-semibold disabled:bg-gray-400 flex items-center gap-2"
              >
                <MdSave className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Rule'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DQRuleManager;
