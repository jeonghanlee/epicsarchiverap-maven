/* The check of a written Analyzer address against its declaration, docs/analyzer-address.openapi.json, read by the
   address drivers of the regression runs. */

/* Validates a written query against the declaration (spec, the parsed OpenAPI document): every key is a declared
   parameter (or a deepObject key of one), every value fits its schema (enum, pattern, number range, boolean, integer),
   and the order is pv first then code-point order. Returns the problems found, none for a valid address. */
function validateAddress(spec, search) {
    const SPEC = spec;
    const parameters = new URLSearchParams(search);
    const declared = SPEC.components.parameters;
    const schemas = SPEC.components.schemas;
    const resolve = (schema) => (schema && schema.$ref ? schemas[schema.$ref.split('/').pop()] : schema);
    const problems = [];
    const fits = (schema, value) => {
        schema = resolve(schema);
        if (!schema) return true;
        if (schema.oneOf) return schema.oneOf.some((option) => fits(option, value));
        if (schema.enum && !schema.enum.includes(schema.type === 'integer' ? Number(value) : value)) return false;
        if (schema.pattern && !new RegExp(schema.pattern).test(value)) return false;
        if (schema.type === 'boolean' && !['true', 'false'].includes(value)) return false;
        if (schema.type === 'integer' && !/^\d+$/.test(value)) return false;
        if (schema.type === 'number' && !Number.isFinite(Number(value))) return false;
        if (schema.minimum !== undefined && Number(value) < schema.minimum) return false;
        if (schema.maximum !== undefined && Number(value) > schema.maximum) return false;
        if (schema.exclusiveMinimum !== undefined && Number(value) <= schema.exclusiveMinimum) return false;
        if (schema.maxLength !== undefined && [...value].length > schema.maxLength) return false;
        return true;
    };
    for (const [key, value] of parameters) {
        const deep = /^([A-Za-z]+)\[(.*)\]$/.exec(key);
        const name = deep ? deep[1] : key;
        const parameter = declared[name];
        if (!parameter) { problems.push(`unknown ${key}`); continue; }
        if (deep && parameter.style !== 'deepObject') { problems.push(`${name} is not a deepObject`); continue; }
        if (!deep && parameter.style === 'deepObject') { problems.push(`${name} written without a key`); continue; }
        let schema = parameter.schema;
        if (deep) {
            const object = resolve(schema);
            schema = object.properties && object.properties[deep[2]] ? object.properties[deep[2]] : object.additionalProperties;
            if (object.properties && !object.properties[deep[2]]) { problems.push(`unknown field ${key}`); continue; }
        } else if (resolve(schema).type === 'array') {
            const items = resolve(schema).items;
            const values = parameter.explode === false ? value.split(',') : [value];
            for (const item of values) if (!fits(items, item)) problems.push(`${key}=${item}`);
            continue;
        }
        if (!fits(schema, value)) problems.push(`${key}=${value}`);
    }
    const keys = [...parameters.keys()];
    const pvCount = keys.filter((key) => key === 'pv').length;
    const rest = keys.slice(pvCount);
    if (keys.slice(0, pvCount).some((key) => key !== 'pv')) problems.push('pv not first');
    if (rest.some((key) => key === 'pv')) problems.push('pv after other keys');
    if (rest.join('\n') !== [...rest].sort().join('\n')) problems.push('not in code-point order');
    return problems;
}

module.exports = { validateAddress };
