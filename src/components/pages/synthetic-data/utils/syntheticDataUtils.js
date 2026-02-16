export const validateTableMetadata = (tables) => {
    const errors = [];

    Object.entries(tables).forEach(([tableName, table]) => {
        if (!table.columns || Object.keys(table.columns).length === 0) {
            errors.push(`Table "${tableName}" has no columns defined`);
        }

        if (table.primary_key && !table.columns[table.primary_key]) {
            errors.push(`Table "${tableName}" primary key "${table.primary_key}" does not exist in columns`);
        }
    });

    return errors;
};

export const validateRelationships = (relationships, tables) => {
    const errors = [];

    relationships.forEach((rel, index) => {
        if (!tables[rel.parent_table]) {
            errors.push(`Relationship ${index + 1}: Parent table "${rel.parent_table}" does not exist`);
        }

        if (!tables[rel.child_table]) {
            errors.push(`Relationship ${index + 1}: Child table "${rel.child_table}" does not exist`);
        }

        if (tables[rel.parent_table] && !tables[rel.parent_table].columns[rel.parent_column]) {
            errors.push(`Relationship ${index + 1}: Parent column "${rel.parent_column}" does not exist in table "${rel.parent_table}"`);
        }

        if (tables[rel.child_table] && !tables[rel.child_table].columns[rel.child_column]) {
            errors.push(`Relationship ${index + 1}: Child column "${rel.child_column}" does not exist in table "${rel.child_table}"`);
        }
    });

    return errors;
};

export const generateMetadataPreview = (metadata) => {
    const tableCount = Object.keys(metadata.tables || {}).length;
    const relationshipCount = (metadata.relationships || []).length;
    const totalColumns = Object.values(metadata.tables || {})
        .reduce((acc, table) => acc + Object.keys(table.columns || {}).length, 0);

    return {
        tableCount,
        relationshipCount,
        totalColumns,
        tablesWithPrimaryKeys: Object.values(metadata.tables || {})
            .filter(table => table.primary_key).length
    };
};