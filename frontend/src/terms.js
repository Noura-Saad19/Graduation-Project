// A term as the API names it, in the language the page is in.
//
// The API answers with a label built in English - "September 2023", "Fall 2023"
// - and the page printed it as it came, so an Arabic page carried an English
// month in its picker. The label is the same term either way; only the words
// change.
const AR_MONTHS = {
    January: 'يناير',
    February: 'فبراير',
    March: 'مارس',
    April: 'أبريل',
    May: 'مايو',
    June: 'يونيو',
    July: 'يوليو',
    August: 'أغسطس',
    September: 'سبتمبر',
    October: 'أكتوبر',
    November: 'نوفمبر',
    December: 'ديسمبر',
};

const AR_SEASONS = {
    Fall: 'خريف',
    Spring: 'ربيع',
    Summer: 'صيف',
    Winter: 'شتاء',
    Autumn: 'خريف',
    Annual: 'العام الدراسي',
};

// The digits stay as they are: the faculty reads 2023, not ٢٠٢٣, everywhere else
// in the system, and a picker that switched numerals would be the odd one out.
export function termLabel(label, lang) {
    const text = label === null || label === undefined ? '' : String(label);

    if (lang !== 'ar' || text === '') {
        return text;
    }

    // The API answers "2023 September": the year first, then the month. Arabic
    // reads the month first, so the two are put back in that order.
    const yearFirst = text.match(/^(\d{4})\s+([A-Za-z]+)$/);

    if (yearFirst) {
        const month = AR_MONTHS[yearFirst[2]] || AR_SEASONS[yearFirst[2]] || yearFirst[2];

        return month + ' ' + yearFirst[1];
    }

    return text
        .split(/(\s+)/)
        .map((word) => AR_MONTHS[word] || AR_SEASONS[word] || word)
        .join('');
}
