export const sdtypes = {
    categorical: "categorical",
    numerical: "numerical",
    datetime: "datetime",
    boolean: "boolean",
    id: "id"
};

export const getColumnTypes = () => [
    { value: "categorical", label: "Categorical" },
    { value: "numerical", label: "Numerical" },
    { value: "datetime", label: "DateTime" },
    { value: "boolean", label: "Boolean" },
    { value: "id", label: "ID" }
];

export const getRelationshipTypes = () => [
    { value: "one_to_one", label: "One to One" },
    { value: "one_to_many", label: "One to Many" },
    { value: "many_to_one", label: "Many to One" },
    { value: "many_to_many", label: "Many to Many" }
];