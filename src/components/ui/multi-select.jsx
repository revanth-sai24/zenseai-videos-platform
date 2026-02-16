"use client";

import * as React from "react";
import { Check, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

export function MultiSelect({
    options = [],
    selected = [],
    onChange,
    placeholder = "Select items...",
    className,
    disabled = false,
}) {
    const [open, setOpen] = React.useState(false);

    const handleSelect = (currentValue) => {
        const newSelected = selected.includes(currentValue)
            ? selected.filter((item) => item !== currentValue)
            : [...selected, currentValue];
        onChange(newSelected);
    };

    const handleRemove = (item, e) => {
        e.stopPropagation();
        onChange(selected.filter((i) => i !== item));
    };

    const selectedOptions = options.filter((option) =>
        selected.includes(String(option.value))
    );

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn(
                        "w-full justify-between h-auto min-h-12 bg-white border-slate-300 hover:bg-slate-50",
                        disabled && "opacity-50 cursor-not-allowed",
                        className
                    )}
                    disabled={disabled}
                >
                    <div className="flex flex-wrap gap-1 flex-1">
                        {selectedOptions.length === 0 ? (
                            <span className="text-slate-500">{placeholder}</span>
                        ) : (
                            selectedOptions.map((option) => (
                                <Badge
                                    key={option.value}
                                    variant="secondary"
                                    className="mr-1 bg-blue-100 text-blue-950 hover:bg-blue-200"
                                >
                                    {option.label}
                                    <button
                                        className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                handleRemove(String(option.value), e);
                                            }
                                        }}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                        }}
                                        onClick={(e) => handleRemove(String(option.value), e)}
                                    >
                                        <X className="h-3 w-3 text-blue-950 hover:text-blue-900" />
                                    </button>
                                </Badge>
                            ))
                        )}
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-50 ml-2" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0" align="start">
                <Command>
                    <CommandInput placeholder="Search connections..." className="h-9" />
                    <CommandEmpty>No connections found.</CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                        {options.map((option) => (
                            <CommandItem
                                key={option.value}
                                value={String(option.value)}
                                onSelect={() => handleSelect(String(option.value))}
                            >
                                <div className="flex items-center gap-2 flex-1">
                                    <Check
                                        className={cn(
                                            "h-4 w-4",
                                            selected.includes(String(option.value))
                                                ? "opacity-100"
                                                : "opacity-0"
                                        )}
                                    />
                                    <span>{option.label}</span>
                                    {option.type && (
                                        <span className="text-xs text-slate-500">
                                            ({option.type})
                                        </span>
                                    )}
                                </div>
                            </CommandItem>
                        ))}
                    </CommandGroup>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
