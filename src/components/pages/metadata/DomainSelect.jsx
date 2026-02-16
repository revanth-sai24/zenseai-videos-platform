import React from 'react';
import ReactSelect from 'react-select';

export default function DomainSelect({ domains, value, onChange, loading }) {
    // Handle both string and object domains
    const options = domains.map(domain =>
        typeof domain === 'string'
            ? { value: domain, label: domain }
            : { value: domain.id, label: domain.name }
    );
    return (
        <div>
            <label className="block text-black-700 font-semibold mb-1">Select Dataset</label>
            <ReactSelect
                value={options.find(opt => opt.value === value) || null}
                onChange={opt => onChange(opt ? opt.value : '')}
                options={options}
                className="w-72"
                placeholder="Select Domain"
                isDisabled={loading}
                isClearable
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