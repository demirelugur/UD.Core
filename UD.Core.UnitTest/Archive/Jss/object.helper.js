import { message } from "antd";
const GuidEmpty = '00000000-0000-0000-0000-000000000000';
const GuidMaxValue = 'FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF';
const applyNumericMask = (value, mask) => {
    if (typeof mask !== 'string' || mask.length === 0) { return value ?? ''; }
    let i, maskChar, digitIndex = 0, result = '', digits = String(value ?? '').replace(/\D/g, '');
    for (i = 0; i < mask.length; i += 1) {
        maskChar = mask[i];
        if (maskChar === '9') {
            if (digitIndex >= digits.length) { break; }
            result += digits[digitIndex];
            digitIndex += 1;
            continue;
        }
        if (digitIndex < digits.length) { result += maskChar; }
    }
    return result;
};
const beautifyPhoneNumber = (value) => {
    if (isNullOrEmpty(value)) { return ''; }
    let s = String(value).trim();
    if (s.length !== 10) { return ''; }
    if (!/^\d+$/.test(s)) { return ''; }
    return `(${s.substring(0, 3)}) ${s.substring(3, 6)}-${s.substring(6, 10)}`;
};
const beautifyTurkishPlate = (value) => {
    if (isNullOrEmpty(value)) { return ''; }
    value = String(value).trim().toUpperCase();
    let index = 2;
    while (index < value.length && value.charCodeAt(index) >= 65 && value.charCodeAt(index) <= 90) { index++; }
    return (index > 2 && index <= 5) ? `${value.slice(0, 2)} ${value.slice(2, index)} ${value.slice(index)}` : value;
};
const copyAsync = async (copiedData) => {
    try {
        await navigator.clipboard.writeText(copiedData);
        message.success('Kopyalama başarılı');
    } catch (_) { message.error('Kopyalama başarısız'); }
};
const decodeTokenPayload = (token) => {
    if (isNullOrEmpty(token)) { return null; }
    let split = String(token).trim().split('.');
    let payloadPart = (split.length > 1 ? split[1] : '');
    if (isNullOrEmpty(payloadPart)) { return null; }
    try {
        let base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
        let padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
        let binary = atob(padded);
        let bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
        let json = new TextDecoder('utf-8').decode(bytes);
        return JSON.parse(json);
    } catch { return null; }
};
const distinct = (array) => [...new Set(array)];
const downloadFromPath = (path, title) => {
    if (typeof path !== 'string') { path = String(path || ''); }
    path = path.trim();
    if (path.length > 0 && path[0] === '/') { path = path.slice(1); }
    if (isNullOrEmpty(path)) { throw new Error('Dosya yolu boş olamaz'); }
    if (isNullOrEmpty(title)) { throw new Error('Dosya başlığı boş olamaz'); }
    let link = document.createElement("a");
    let baseUrl = import.meta.env.BASE_URL || '/';
    link.href = baseUrl.concat(path);
    link.download = title;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
};
const generateGuid = () => {
    if (typeof crypto === 'object' && typeof crypto.randomUUID === 'function') { return crypto.randomUUID(); }
    let r, v;
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
        r = (Math.random() * 16) | 0;
        v = c === "x" ? r : ((r & 0x3) | 0x8);
        return v.toString(16);
    });
};
const groupBy = (array, ...keySelectors) => { /* Örnek kullanım: Tekli Gruplama: groupBy(users, x => x.city), groupBy(users, "city"); Çoklu Gruplama: groupBy(users, x => x.city, x => x.age), groupBy(users, "city", "age"), groupBy(users, ["city", "age"]) */
    let key;
    return array.reduce((acc, item) => {
        key = keySelectors.map(selector => (typeof selector === "function" ? selector(item) : item[selector])).join('|');
        (acc[key] ??= []).push(item);
        return acc;
    }, {});
};
const isNotNullOrEmpty = (value) => !isNullOrEmpty(value);
const isNullOrEmpty = (value) => {
    if (isNullOrUndefined(value)) { return true; }
    if (typeof value === 'object') {
        if (value instanceof Date) {
            if (!Number.isInteger(value.valueOf())) { return true; }
            let minDate = new Date(1753, 0, 1);
            let maxDate = new Date(9999, 11, 31, 23, 59, 59, 999);
            return value <= minDate || value >= maxDate;
        }
        if (Array.isArray(value)) { return value.length === 0; }
        if (Object.getPrototypeOf(value) === Object.prototype) { return Object.keys(value).length === 0; }
    }
    if (typeof value === 'string') {
        let trimmedValue = value.trim();
        if (trimmedValue.length === 0) { return true; }
        if (trimmedValue === GuidEmpty) { return true; }
        if (['undefined', 'null'].includes(trimmedValue.toLowerCase())) { return true; }
    }
    return false;
};
const isNullOrUndefined = (value) => (typeof value === 'undefined' || value === null);
const isObject = (value) => {
    if (isNullOrUndefined(value)) { return false; }
    return (typeof value === 'object' && !Array.isArray(value));
};
const isTokenExpired = (token) => {
    let payload = decodeTokenPayload(token);
    if (isObject(payload) && typeof payload.exp === 'number') { return Date.now() >= (payload.exp * 1000) }
    return true;
};
const isValidEmail = (value) => {
    if (isNullOrEmpty(value)) { return false; }
    let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
};
const isValidGuid = (value, isIncludeGuidEmpty) => {
    if (isNullOrUndefined(value)) { return false; }
    if (typeof value !== 'string') { return false; }
    value = String(value).trim();
    if (value === GuidEmpty) { return (typeof isIncludeGuidEmpty === 'boolean' && isIncludeGuidEmpty); }
    let guidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
    return guidRegex.test(value);
};
const isValidPhoneNumber = (value) => {
    if (isNullOrEmpty(value)) { return false; }
    let cleanedValue = value.replace(/[()\s-]/g, '');
    let phoneRegex = /^\d{10}$/;
    return phoneRegex.test(cleanedValue);
};
const jsonBeauty = (value, indent = 4) => {
    try {
        let json = (typeof value === "string" ? JSON.parse(value) : value);
        return JSON.stringify(json, null, indent);
    } catch (_) {
        throw new Error("Invalid JSON");
    }
};
const toTitleCase = (value) => {
    let locale = 'tr-TR';
    value = toTitleCaseBase(value, true, ['.', '+', '(', '-'], locale);
    if (value === '') { return ''; }
    let word;
    for (word of ['Ancak', 'Ama', 'Da', 'De', 'Fakat', 'Gibi', 'İle', 'İse', 'Ki', 'Lakin', 'Ve', 'Veya']) { value = value.replaceAll(` ${word} `, ` ${word.toLocaleLowerCase(locale)} `); }
    return value.replaceAll('+', ' + ').replaceAll('-', ' - ');
};
const toTitleCaseBase = (value, isWhiteSpace = true, punctuations = [], locale = 'tr-TR') => {
    if (isNullOrEmpty(value)) { return ''; }
    let ch, result = '', newWord = true, separators = new Set(punctuations || []);
    if (isWhiteSpace) { separators.add(' '); }
    value = String(value).trim();
    for (ch of value) {
        if (separators.has(ch)) {
            result += ch;
            newWord = true;
        }
        else if (newWord) {
            result += ch.toLocaleUpperCase(locale);
            newWord = false;
        }
        else { result += ch.toLocaleLowerCase(locale); }
    }
    return result;
};
const stringNormalize = (value) => {
    if (isNullOrEmpty(value)) { return ''; }
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ç/g, 'c').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ı/g, 'i').replace(/Ç/g, 'C').replace(/Ş/g, 'S').replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ö/g, 'O').replace(/İ/g, 'I');
};
export const objectHelper = {
    GuidEmpty,
    GuidMaxValue,
    applyNumericMask,
    beautifyPhoneNumber,
    beautifyTurkishPlate,
    copyAsync,
    decodeTokenPayload,
    distinct,
    downloadFromPath,
    generateGuid,
    groupBy,
    isNotNullOrEmpty,
    isNullOrEmpty,
    isNullOrUndefined,
    isObject,
    isTokenExpired,
    isValidEmail,
    isValidGuid,
    isValidPhoneNumber,
    jsonBeauty,
    toTitleCase,
    toTitleCaseBase,
    stringNormalize
};