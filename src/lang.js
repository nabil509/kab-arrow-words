import kab from "./lang/kab.json";

const languages = { kab: kab };

export function get(key) {
    const parts = key.split(".");
    let value = languages.kab;

    parts.forEach(part => {
        value = value && value[part];
    });

    return value;
}

export function t(key, variables = {}) {
    let value = get(key);

    if (typeof value !== "string") {
        return key;
    }

    return Object.keys(variables).reduce((text, name) =>
        text.replace(new RegExp("\\{" + name + "\\}", "g"), variables[name]),
    value);
}
