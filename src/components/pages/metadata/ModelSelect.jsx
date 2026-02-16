import React from 'react';
import ReactSelect from 'react-select';

const MODEL_OPTIONS = [
    { value: 'gpt-4o', label: 'GPT-4o' },
    { value: 'snowflake-cortex', label: 'Snowflake Cortex' },
    { value: 'mosaic', label: 'Mosaic' }
];

export default function ModelSelect({ value, onChange, loading = false, disabled = false, height = 40 }) {
    // Debug logging to ensure all options are available
    console.log('ModelSelect OPTIONS:', MODEL_OPTIONS);
    console.log('ModelSelect current value:', value);
    
    return (
        <div>
            <label className="block text-black-700 font-semibold mb-1">Select Model</label>
            <ReactSelect
                value={MODEL_OPTIONS.find(opt => opt.value === value) || null}
                onChange={opt => onChange(opt ? opt.value : '')}
                options={MODEL_OPTIONS}
                className="w-72"
                placeholder="Select Model"
                isDisabled={loading || disabled}
                menuPlacement="auto"
                styles={{
                    menu: (provided) => ({
                        ...provided,
                        zIndex: 9999
                    }),
                    option: (provided, state) => ({
                        ...provided,
                        whiteSpace: 'normal',
                        wordBreak: 'break-all',
                        color: '#111',
                        backgroundColor: state.isSelected
                            ? '#e0e7ff'
                            : state.isFocused
                                ? '#f3f6fb'
                                : '#fff'
                    }),
                    singleValue: (provided) => ({
                        ...provided,
                        color: '#111'
                    }),
                    input: (provided) => ({
                        ...provided,
                        color: '#111'
                    })
                }}
            />
        </div>
    );
}
