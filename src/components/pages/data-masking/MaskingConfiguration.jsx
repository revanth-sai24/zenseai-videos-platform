import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const MaskingConfiguration = ({
	selectedTable,
	tableColumns,
	selectedColumns,
	columnActions,
	loadingColumns,
	isMasking,
	onColumnSelect,
	onActionChange,
	onApplyMasking
}) => {
	if (loadingColumns) {
		return (
			<Card className="mb-8 shadow-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
				<CardContent className="p-6">
					<div className="flex justify-center items-center py-8">
						<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
						<span className="ml-3 text-gray-600">Loading columns...</span>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="mb-8 shadow-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
			<CardContent className="p-6">
				<div className="space-y-6">
					<div className="flex items-center justify-between">
						<div>
							<h3 className="text-lg font-semibold text-gray-900 dark:text-white">
								Selected Table: {selectedTable}
							</h3>
							<p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
								Columns highlighted are detected as PII by GenAI
							</p>
						</div>
						<Button 
							variant="outline"
							onClick={() => {/* Handle table change */}}
							className="text-sm"
						>
							Select Another Table
						</Button>
					</div>

					{/* Column Configuration Table */}
					<div className="overflow-x-auto">
						<table className="min-w-full">
							<thead className="bg-gray-100 dark:bg-gray-700">
								<tr>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
										
									</th>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
										Column Name
									</th>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
										Action
									</th>
									<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
										Masking Format / Anonymize Preview
									</th>
								</tr>
							</thead>
							<tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
								{tableColumns.map((column) => (
									<tr 
										key={column.name} 
										className={`${column.isPII ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''} hover:bg-gray-50 dark:hover:bg-gray-700`}
									>
										<td className="px-6 py-4 whitespace-nowrap">
											<input
												type="checkbox"
												checked={selectedColumns.has(column.name)}
												onChange={(e) => onColumnSelect(column.name, e.target.checked)}
												className="h-4 w-4 text-blue-900 focus:ring-blue-900 border-gray-300 rounded"
											/>
										</td>
										<td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
											{column.name}
											{column.isPII && (
												<span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
													PII
												</span>
											)}
										</td>
										<td className="px-6 py-4 whitespace-nowrap">
											<div className="flex space-x-4">
												<label className="inline-flex items-center">
													<input
														type="radio"
														name={`action-${column.name}`}
														value="mask"
														checked={columnActions[column.name] === 'mask' || !columnActions[column.name]}
														onChange={() => onActionChange(column.name, 'mask')}
														className="form-radio h-4 w-4 text-blue-900"
													/>
													<span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Mask</span>
												</label>
												<label className="inline-flex items-center">
													<input
														type="radio"
														name={`action-${column.name}`}
														value="anonymize"
														checked={columnActions[column.name] === 'anonymize'}
														onChange={() => onActionChange(column.name, 'anonymize')}
														className="form-radio h-4 w-4 text-blue-900"
													/>
													<span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Anonymize</span>
												</label>
											</div>
										</td>
										<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
											{selectedColumns.has(column.name) ? (
												columnActions[column.name] === 'anonymize' ? 
													`${generatePreview(column.name, column.dataType, 'anonymize')}` :
													`***MASKED***`
											) : (
												<span className="text-gray-400">Not selected</span>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					{/* Action Options */}
					<div className="space-y-4">
						<div>
							<h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Action Options:</h4>
							<ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
								<li>
									<strong>Apply Mask/Anonymize:</strong> Configure masking/anonymization for runtime viewing (original data remains unchanged)
								</li>
								<li className="text-red-600 dark:text-red-400">
									<strong>Permanent Masking/Anonymization:</strong> Permanently replace original data with masked/anonymized values in database (cannot be undone!)
								</li>
							</ul>
							<p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
								<strong>Note:</strong> Masking preserves data format. Anonymization replaces with random UUIDs. Both can be applied together.
							</p>
						</div>

						{/* Action Buttons */}
						<div className="flex space-x-4">
							<Button
								onClick={() => onApplyMasking(false)}
								disabled={selectedColumns.size === 0 || isMasking}
								className="bg-blue-900 hover:bg-blue-950 text-white"
							>
								{isMasking ? (
									<>
										<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
										Applying...
									</>
								) : (
									'Apply Mask/Anonymize'
								)}
							</Button>
							<Button
								onClick={() => onApplyMasking(true)}
								disabled={selectedColumns.size === 0 || isMasking}
								variant="destructive"
								className="bg-red-600 hover:bg-red-700 text-white"
							>
								Permanent Masking/Anonymization
							</Button>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
};

// Helper function to generate preview text
const generatePreview = (columnName, dataType, action) => {
	if (action === 'anonymize') {
		const randomId = Math.random().toString(36).substr(2, 8);
		return `${randomId}-${Math.random().toString(36).substr(2, 4)}`;
	}
	return '***MASKED***';
};

export default MaskingConfiguration;