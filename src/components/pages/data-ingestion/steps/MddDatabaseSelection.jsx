"use client";

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { FiDatabase, FiSearch, FiCheck } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { setMddSelectedDatabase, setMddDatabaseSearchTerm } from '@/store/slices/data_ingestion/stepperSlice';

const MddDatabaseSelection = () => {
    const dispatch = useDispatch();
    const {
        sourceConnections,
        mddConfiguration
    } = useSelector((state) => state.stepper);

    const { selectedDatabase, databaseSearchTerm } = mddConfiguration;

    console.log('Source Connections:', sourceConnections);
    // Filter databases based on search term
    const filteredDatabases = sourceConnections.filter(db =>
        db.name.toLowerCase().includes(databaseSearchTerm.toLowerCase()) ||
        db.type.toLowerCase().includes(databaseSearchTerm.toLowerCase())
    );

    const handleDatabaseSelect = (database) => {
        dispatch(setMddSelectedDatabase(database));
    };

    const handleSearchChange = (e) => {
        dispatch(setMddDatabaseSearchTerm(e.target.value));
    };

                        {/*
                     Mysql_AI_INFUSED_DE, Postgresql_AI_INFUSED_DE_public, Databricks_mdd_fw_mdd_fw, Rds_postgres_postgres_mdd_dq
                     */}
    const connection_names=[
        {
            id:1,
            name:"Mysql_AI_INFUSED_DE",
            type:"MYSQL"
        },
        {
            id:2,
            name:"Postgresql_AI_INFUSED_DE_public",
            type:"POSTGRESQL"
        },
        {
            id:3,
            name:"Databricks_mdd_fw_mdd_fw",
            type:"DATABRICKS"
        },
        {
            id:4,
            name:"Rds_postgres_postgres_mdd_dq",
            type:"POSTGRESQL"
        }

    ]

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center space-x-3"
                >
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <FiDatabase className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Select Database for MDD Framework</h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Choose a database connection to store MDD Framework metadata and configuration.
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Content */}
            <div className="flex-1 p-6">
                {/* Search Box */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-6"
                >
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            type="text"
                            placeholder="Search database connections..."
                            value={databaseSearchTerm}
                            onChange={handleSearchChange}
                            className="pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        />
                    </div>
                </motion.div>

                {/* Database List */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-3 mb-6 max-h-80 overflow-y-auto pr-2"
                >
                    {connection_names.map((database, index) => (
                        <motion.div
                            key={database.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            onClick={() => handleDatabaseSelect(database)}
                            className={cn(
                                "flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md",
                                selectedDatabase?.id === database.id || selectedDatabase?.name === database.name
                                    ? "border-purple-500 bg-purple-50 shadow-md"
                                    : "border-gray-200 hover:border-purple-300 hover:bg-purple-25"
                            )}
                        >
                            <div className="flex items-center space-x-3">
                                <div className="flex items-center space-x-2">
                                    <div
                                        className={cn(
                                            "w-4 h-4 rounded-full border-2 transition-colors duration-200",
                                            selectedDatabase?.id === database.id || selectedDatabase?.name === database.name
                                                ? "border-purple-500 bg-purple-500"
                                                : "border-gray-300"
                                        )}
                                    >
                                        {(selectedDatabase?.id === database.id || selectedDatabase?.name === database.name) && (
                                            <div className="w-full h-full rounded-full bg-white scale-50"></div>
                                        )}
                                    </div>
                                    <span className="font-medium text-gray-900">{database.name}</span>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className={cn(
                                    "px-3 py-1 rounded-full text-xs font-medium",
                                    database.type === 'POSTGRESQL' ? "bg-blue-100 text-blue-800" :
                                        database.type === 'MYSQL' ? "bg-orange-100 text-orange-800" :
                                            database.type === 'SNOWFLAKE' ? "bg-cyan-100 text-cyan-800" :
                                                "bg-gray-100 text-gray-800"
                                )}>
                                    {database.type}
                                </span>
                                {(selectedDatabase?.id === database.id || selectedDatabase?.name === database.name) && (
                                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                        <FiCheck className="w-3 h-3 text-white" />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Empty State */}
                {filteredDatabases.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12"
                    >
                        <FiDatabase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg font-medium">No databases found</p>
                        <p className="text-gray-400 text-sm mt-2">
                            Try adjusting your search terms or check your database connections.
                        </p>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default MddDatabaseSelection;
