
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { HiCheck } from "react-icons/hi2";
import ConnectionDropdown from "@/components/pages/tech-modernization/ConnectionDropdown"
export default function AddTechForm({
    connections,
    selectedConnection,
    setSelectedConnection,
    domainInput,
    setDomainInput,
    onFetchTables,
    loading,
    disableDomainInput,
    fetchTablesDisabled,
    selectedObjectType,
    setSelectedObjectType,
}) {
    // Only allow submit if dataset name is filled and connection is selected (for submit, not fetch tables)
    const isFormValid = selectedConnection && domainInput?.trim() && !loading && !disableDomainInput;

    return (
        <Card className="bg-slate-50 border-slate-200">
            <CardContent className="p-6">
                <form
                    className="flex gap-6 flex-wrap"
                    onSubmit={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Form submitted, fetchTablesDisabled:', fetchTablesDisabled);
                        if (!fetchTablesDisabled) {
                            onFetchTables();
                        }
                    }}
                >
                    {/* Connection Selection */}
                    <div className="min-w-[280px] flex-1">
                        <Label
                            htmlFor="connection"
                            className="text-slate-800 font-semibold mb-2 block"
                        >
                            Choose Connection *
                        </Label>
                        <ConnectionDropdown
                            visible={false}
                            connections={connections}
                            value={selectedConnection}
                            onChange={(e) => setSelectedConnection(e.target.value)}
                            loading={loading}
                        />
                    </div>

                    {/* Object Type Selection - Only show if props are passed */}
                    {selectedObjectType !== undefined && setSelectedObjectType && (
                        <div className="min-w-[280px] flex-1">
                            <Label
                                htmlFor="objectType"
                                className="text-slate-800 font-semibold mb-2 block"
                            >
                                Select Object Type *
                            </Label>
                            <Select
                                value={selectedObjectType}
                                onValueChange={setSelectedObjectType}
                            >
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Select object type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="tables">Tables</SelectItem>
                                    <SelectItem value="procedures">Stored Procedures</SelectItem>
                                    <SelectItem value="functions">Functions</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Domain Name Input */}
                    {/* <div className="min-w-[280px] flex-1">
                        <Label
                            htmlFor="domain"
                            className="text-slate-800 font-semibold mb-2 block"
                        >
                            Dataset Name *
                        </Label>
                        <Input
                            id="domain"
                            type="text"
                            value={domainInput}
                            onChange={(e) => setDomainInput(e.target.value)}
                            placeholder="Enter domain name (e.g., finance, sales, hr)"
                            disabled={disableDomainInput}
                            className={`
                                ${!disableDomainInput && selectedConnection && !loading
                                    ? "bg-white border-slate-300"
                                    : "bg-slate-100 border-slate-200"
                                }
                                ${!disableDomainInput && selectedConnection && !domainInput?.trim()
                                    ? "border-red-400"
                                    : ""
                                }
                                transition-colors focus:ring-2 focus:ring-blue-900 focus:border-blue-900
                            `}
                            style={{
                                padding: 21.5,
                            }}
                        />

                    </div> */}

                    {/* Submit Button */}
                    <div className="min-w-[160px] pt-5" >
                        <Button
                            type="submit"
                            disabled={fetchTablesDisabled}
                            size="lg"
                            onClick={(e) => {
                                console.log('Button clicked, disabled:', fetchTablesDisabled);
                                if (fetchTablesDisabled) {
                                    e.preventDefault();
                                    e.stopPropagation();
                                }
                            }}
                            className={`
                                w-full h-11 gap-2 font-medium
                                ${!fetchTablesDisabled
                                    ? "bg-blue-900 hover:bg-blue-950 text-white shadow-sm hover:shadow-md"
                                    : "bg-slate-300 text-slate-500 cursor-not-allowed hover:bg-slate-300"
                                }
                                transition-all duration-200
                            `}
                        >
                            {/* {loading ? (
                                <><LoadingSpinner size="sm" />
                                    <span>Loading...</span>
                                </>
                            ) : ( */}
                            <>
                                {/* <HiCheck className="h-4 w-4" /> */}
                                <span>Fetch</span>
                            </>
                            {/* )} */}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}