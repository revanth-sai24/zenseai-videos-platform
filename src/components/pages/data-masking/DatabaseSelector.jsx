import React from "react";
import { Card, CardContent } from "@/components/ui/card";

const DatabaseSelector = ({
	selectedDatabase,
	selectedSchema,
	selectedTable,
	availableDatabases,
	availableSchemas,
	availableTables,
	loadingSchemas,
	loadingTables,
	onDatabaseChange,
	onSchemaChange,
	onTableChange
}) => (
	<Card className="mb-8 shadow-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
		<CardContent className="p-6">
			<div className="space-y-6">
				<div>
					<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
						Data Source Configuration
					</h3>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
								Database:
							</label>
							<select
								value={selectedDatabase}
								onChange={(e) => onDatabaseChange(e.target.value)}
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
							>
								<option value="">Select a database...</option>
								{availableDatabases.map((db) => (
									<option key={db.connection_id} value={db.connection_name}>
										{db.connection_name}
									</option>
								))}
							</select>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
								Schema:
							</label>
							<select
								value={selectedSchema}
								onChange={(e) => onSchemaChange(e.target.value)}
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
								disabled={!selectedDatabase || loadingSchemas}
							>
								<option value="">
									{loadingSchemas ? "Loading schemas..." : "Select a schema..."}
								</option>
								{availableSchemas.map((schema) => (
									<option key={schema} value={schema}>
										{schema}
									</option>
								))}
							</select>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
								Table:
							</label>
							<select
								value={selectedTable}
								onChange={(e) => onTableChange(e.target.value)}
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
								disabled={!selectedSchema || loadingTables}
							>
								<option value="">
									{loadingTables ? "Loading tables..." : "Select a table..."}
								</option>
								{availableTables.map((table) => (
									<option key={table} value={table}>
										{table}
									</option>
								))}
							</select>
						</div>
					</div>
				</div>
			</div>
		</CardContent>
	</Card>
);

export default DatabaseSelector;