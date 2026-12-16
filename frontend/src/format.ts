// Numbers from the database come back at full float precision, so a column can
// read "56.28999999999999". Whole numbers stay as they are; anything else shows
// two decimals. Values that are not numbers pass through untouched.
export default function num(value: string | number | null | undefined) {
    const n = Number(value);
    if (value === null || value === undefined || value === '' || !Number.isFinite(n)) {
        return value;
    }
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
