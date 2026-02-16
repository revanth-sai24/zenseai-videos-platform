import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const ViewDownloadData = ({
	selectedDatabase,
	selectedSchema,
	selectedTable,
	availableDatabases,
	availableSchemas,
	availableTables,
	loadingSchemas,
	loadingTables,
	maskingResults,
	onDatabaseChange,
	onSchemaChange,
	onTableChange
}) => {
	const [viewingData, setViewingData] = useState(false);
	const [tableData, setTableData] = useState(null);
	const [downloadFormat, setDownloadFormat] = useState('CSV');

	// Mock data for demonstration
	const mockData = [
		{
			"Address": "***MASKED***",
			"Age Bracket": "Less than 20",
			"City": "Yonkers",
			"Country": "USA",
			"Customer ID": "1",
			"Date of Birth": "***MASKED***",
			"Email": "j***@gmail.com",
			"Ethnicity": "American",
			"First Name": "9f6315b6-905c-4aa9-a2a7-3890e90865c6"
		},
		{
			"Address": "***MASKED***",
			"Age Bracket": "30-39",
			"City": "Reading",
			"Country": "USA",
			"Customer ID": "2",
			"Date of Birth": "***MASKED***",
			"Email": "r***@gmail.com",
			"Ethnicity": "Hispanic",
			"First Name": "7ee1b4f1-9cfb-459e-944b-d53eaa57aa24"
		},
		{
			"Address": "***MASKED***",
			"Age Bracket": "60-69",
			"City": "Jersey City",
			"Country": "USA",
			"Customer ID": "3",
			"Date of Birth": "***MASKED***",
			"Email": "j***@aol.com",
			"Ethnicity": "American",
			"First Name": "b93997cc-95ca-48e4-b29f-2fe08a212ac1"
		}
	];

	const handleViewTopRecords = async () => {
		setViewingData(true);
		try {
			// Simulate API call
			await new Promise(resolve => setTimeout(resolve, 1000));
			setTableData(mockData);
		} catch (error) {
			console.error('Error fetching data:', error);
		} finally {
			setViewingData(false);
		}
	};

	const handleDownloadData = () => {
		// Mock download functionality
		const dataStr = JSON.stringify(tableData || mockData, null, 2);
		const dataBlob = new Blob([dataStr], { type: 'application/json' });
		const url = URL.createObjectURL(dataBlob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `${selectedTable || 'data'}.${downloadFormat.toLowerCase()}`;
		link.click();
		URL.revokeObjectURL(url);
	};

	const handleResetSelection = () => {
		setTableData(null);
		onDatabaseChange("");
	};

	return (
		<div className="space-y-8">
			{/* Welcome Message */}
			{maskingResults && (
				<Card className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
					<CardContent className="p-4">
						<div className="flex items-center">
							<div className="text-green-600 dark:text-green-400">
								<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
									<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
								</svg>
							</div>
							<p className="ml-2 text-green-800 dark:text-green-200">
								Welcome, platformadmin@zensar.com - Logged in at: 7/4/2025, 3:52:56 PM
							</p>
						</div>
					</CardContent>
				</Card>
			)}

			{/* View/Download Data Section */}
			<Card className="shadow-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
				<CardContent className="p-6">
					<div className="space-y-6">
						<h2 className="text-xl font-semibold text-gray-900 dark:text-white">
							View/Download Data
						</h2>

						{/* Database Selection */}
						<div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
									Database:
								</label>
								<select
									value={selectedDatabase}
									onChange={(e) => onDatabaseChange(e.target.value)}
									className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
								>
									<option value="">Select database...</option>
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
										{loadingSchemas ? "Loading Schemas..." : "--Select Table--"}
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
									<option value="">--Select Table--</option>
									{availableTables.map((table) => (
										<option key={table} value={table}>
											{table}
										</option>
									))}
								</select>
							</div>
							<div>
								<Button
									onClick={handleViewTopRecords}
									disabled={!selectedTable || viewingData}
									className="w-full bg-blue-900 hover:bg-blue-950 text-white"
								>
									{viewingData ? 'Loading...' : 'View Top 10 Records'}
								</Button>
							</div>
						</div>

						{/* Download Options */}
						<div className="flex items-center space-x-4">
							<div>
								<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
									Download Format:
								</label>
								<select
									value={downloadFormat}
									onChange={(e) => setDownloadFormat(e.target.value)}
									className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
								>
									<option value="CSV">CSV</option>
									<option value="JSON">JSON</option>
									<option value="XLSX">XLSX</option>
								</select>
							</div>
							<div className="pt-6">
								<Button
									onClick={handleDownloadData}
									disabled={!tableData}
									className="bg-teal-600 hover:bg-teal-700 text-white"
								>
									Download All Data
								</Button>
							</div>
							<div className="pt-6">
								<Button
									onClick={handleResetSelection}
									variant="outline"
									className="border-gray-300 text-gray-700 hover:bg-gray-50"
								>
									Reset Selection
								</Button>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Data Table */}
			{tableData && (
				<Card className="shadow-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
					<CardContent className="p-6">
						<div className="overflow-x-auto">
							<table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
								<thead className="bg-gray-50 dark:bg-gray-700">
									<tr>
										{Object.keys(tableData[0] || {}).map((column) => (
											<th
												key={column}
												className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
											>
												{column}
											</th>
										))}
									</tr>
								</thead>
								<tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
									{tableData.map((row, index) => (
										<tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
											{Object.values(row).map((value, cellIndex) => (
												<td
													key={cellIndex}
													className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100"
												>
													{value}
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
};

export default ViewDownloadData;