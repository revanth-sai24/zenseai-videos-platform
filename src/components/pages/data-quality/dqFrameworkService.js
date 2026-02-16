/**
 * Simple DQ Framework Service
 * Handles basic operations for the new DQ rules framework
 */

import axios from 'axios';
import { API_URLs } from '@/lib/apis';

export class DQFrameworkService {
  /**
   * Add DQ rules to the database using the exact backend format
   * @param {Array} rules - Array of rule objects in backend format
   * @returns {Promise} Response from the server
   */
  static async addRules(rules) {
    try {
      const response = await axios.post(API_URLs.dq_add_rules, rules, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error adding DQ rules:', error);
      throw error;
    }
  }

  /**
   * Add a single DQ rule to the database
   * @param {Object} rule - Single rule object in backend format
   * @returns {Promise} Response from the server
   */
  static async addSingleRule(rule) {
    try {
      const response = await axios.post(API_URLs.dq_add_rules, [rule], {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error adding DQ rule:', error);
      throw error;
    }
  }

  /**
   * Get DQ rules from the database
   * @param {string} tableName - Optional table name filter
   * @returns {Promise} Rules data from server
   */
  static async getRules(tableName = null) {
    try {
      const params = {};
      if (tableName) {
        params.table_name = tableName;
      }
      
      const response = await axios.get(API_URLs.dq_get_framework_rules, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching DQ rules:', error);
      throw error;
    }
  }

  /**
   * Get dropdown data for rule creation forms
   * @returns {Promise} Dropdown data
   */
  static async getDropdownData() {
    try {
      const response = await axios.get(API_URLs.dq_dropdown_data);
      return response.data;
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
      throw error;
    }
  }
}

export default DQFrameworkService;
