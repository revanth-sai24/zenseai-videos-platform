"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';

export function DatabaseSelection({
  sourceDatabases = [],
  targetDatabases = [],
  selectedSourceDatabase = null,
  selectedTargetDatabase = null,
  onSourceDatabaseSelect = () => {},
  onTargetDatabaseSelect = () => {},
  onNext = () => {}
}) {
  const [sourceError, setSourceError] = useState('');
  const [targetError, setTargetError] = useState('');
  const [testingConnection, setTestingConnection] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState({});

  // Test connection when database is selected
  const testConnection = async (connectionId, type) => {
    try {
      setTestingConnection(connectionId);
      const response = await axios.post(API_URLs.dataforge_test_connection(connectionId));
      
      setConnectionStatus(prev => ({
        ...prev,
        [connectionId]: { success: true, message: 'Connection successful' }
      }));
    } catch (error) {
      setConnectionStatus(prev => ({
        ...prev,
        [connectionId]: { success: false, message: error.response?.data?.message || 'Connection failed' }
      }));
    } finally {
      setTestingConnection(null);
    }
  };

  const handleSourceDatabaseChange = (value) => {
    const selected = sourceDatabases.find(db => String(db.connection_id) === String(value));
    onSourceDatabaseSelect(selected);
    setSourceError('');
    if (selected) {
      testConnection(selected.connection_id, 'source');
    }
  };

  const handleTargetDatabaseChange = (value) => {
    const selected = targetDatabases.find(db => String(db.connection_id) === String(value));
    onTargetDatabaseSelect(selected);
    setTargetError('');
    if (selected) {
      testConnection(selected.connection_id, 'target');
    }
  };

  const handleNext = () => {
    // Validation
    if (!selectedSourceDatabase) {
      setSourceError('Please select a source database');
      return;
    }
    if (!selectedTargetDatabase) {
      setTargetError('Please select a target database');
      return;
    }

    // Check if connections are tested successfully
    const sourceStatus = connectionStatus[selectedSourceDatabase?.connection_id];
    const targetStatus = connectionStatus[selectedTargetDatabase?.connection_id];

    if (sourceStatus?.success && targetStatus?.success) {
      onNext();
    } else {
      setSourceError(sourceStatus?.success ? '' : 'Source database connection not validated');
      setTargetError(targetStatus?.success ? '' : 'Target database connection not validated');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Database className="w-6 h-6 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold">Select Source & Target Databases</h2>
          <p className="text-gray-600">Choose the source database to read from and target database to write synthetic data to</p>
        </div>
      </div>

      {/* Connection Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Source Database Selection */}
        <Card className={sourceError ? 'border-red-300' : ''}>
          <CardHeader>
            <CardTitle className="text-lg">Source Database</CardTitle>
            <CardDescription>Database containing tables to replicate</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              value={selectedSourceDatabase?.connection_id || ''}
              onValueChange={handleSourceDatabaseChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select source database..." />
              </SelectTrigger>
              <SelectContent>
                {sourceDatabases.length === 0 ? (
                  <SelectItem value="empty" disabled>No databases available</SelectItem>
                ) : (
                  sourceDatabases.map((db) => (
                    <SelectItem key={db.connection_id} value={String(db.connection_id)}>
                      <div>
                        <span className="font-medium">{db.connection_name}</span>
                        <span className="text-gray-500 ml-2">({db.resource_type})</span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            {/* Selected Source Database Info */}
            {selectedSourceDatabase && (
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-sm font-medium text-gray-700">Connection Details:</p>
                <p className="text-xs text-gray-600 mt-1">
                  Type: <span className="font-mono">{selectedSourceDatabase.resource_type}</span>
                </p>
                {selectedSourceDatabase.resource_config?.config?.host && (
                  <p className="text-xs text-gray-600">
                    Host: <span className="font-mono">{selectedSourceDatabase.resource_config.config.host}</span>
                  </p>
                )}
                {selectedSourceDatabase.resource_config?.config?.database && (
                  <p className="text-xs text-gray-600">
                    Database: <span className="font-mono">{selectedSourceDatabase.resource_config.config.database}</span>
                  </p>
                )}
              </div>
            )}

            {/* Connection Status */}
            {selectedSourceDatabase && connectionStatus[selectedSourceDatabase.connection_id] && (
              <Alert className={connectionStatus[selectedSourceDatabase.connection_id].success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                <div className="flex items-start gap-2">
                  {connectionStatus[selectedSourceDatabase.connection_id].success ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
                  )}
                  <AlertDescription className={connectionStatus[selectedSourceDatabase.connection_id].success ? 'text-green-700' : 'text-red-700'}>
                    {connectionStatus[selectedSourceDatabase.connection_id].message}
                  </AlertDescription>
                </div>
              </Alert>
            )}

            {sourceError && (
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <AlertDescription className="text-red-700">{sourceError}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Target Database Selection */}
        <Card className={targetError ? 'border-red-300' : ''}>
          <CardHeader>
            <CardTitle className="text-lg">Target Database</CardTitle>
            <CardDescription>Destination for synthetic data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              value={String(selectedTargetDatabase?.connection_id || '')}
              onValueChange={handleTargetDatabaseChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select target database..." />
              </SelectTrigger>
              <SelectContent>
                {targetDatabases.length === 0 ? (
                  <SelectItem value="empty" disabled>No databases available</SelectItem>
                ) : (
                  targetDatabases.map((db) => (
                    <SelectItem key={db.connection_id} value={String(db.connection_id)}>
                      <div>
                        <span className="font-medium">{db.connection_name}</span>
                        <span className="text-gray-500 ml-2">({db.resource_type})</span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            {/* Selected Target Database Info */}
            {selectedTargetDatabase && (
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-sm font-medium text-gray-700">Connection Details:</p>
                <p className="text-xs text-gray-600 mt-1">
                  Type: <span className="font-mono">{selectedTargetDatabase.resource_type}</span>
                </p>
                {selectedTargetDatabase.resource_config?.config?.host && (
                  <p className="text-xs text-gray-600">
                    Host: <span className="font-mono">{selectedTargetDatabase.resource_config.config.host}</span>
                  </p>
                )}
                {selectedTargetDatabase.resource_config?.config?.database && (
                  <p className="text-xs text-gray-600">
                    Database: <span className="font-mono">{selectedTargetDatabase.resource_config.config.database}</span>
                  </p>
                )}
              </div>
            )}

            {/* Connection Status */}
            {selectedTargetDatabase && connectionStatus[selectedTargetDatabase.connection_id] && (
              <Alert className={connectionStatus[selectedTargetDatabase.connection_id].success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                <div className="flex items-start gap-2">
                  {connectionStatus[selectedTargetDatabase.connection_id].success ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
                  )}
                  <AlertDescription className={connectionStatus[selectedTargetDatabase.connection_id].success ? 'text-green-700' : 'text-red-700'}>
                    {connectionStatus[selectedTargetDatabase.connection_id].message}
                  </AlertDescription>
                </div>
              </Alert>
            )}

            {targetError && (
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <AlertDescription className="text-red-700">{targetError}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button
          onClick={handleNext}
          className="bg-blue-900 hover:bg-blue-950"
          disabled={!selectedSourceDatabase || !selectedTargetDatabase}
        >
          Next: Table Selection
        </Button>
      </div>
    </div>
  );
}
