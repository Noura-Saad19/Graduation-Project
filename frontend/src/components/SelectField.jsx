import React, {useRef} from 'react';
import Select from 'react-select';
import './SelectField.css';

/**
 * The one dropdown in this app.
 *
 * Every native <select> in the system was replaced with this: the browser's own
 * control renders differently in each one, cannot be searched, and keeps its
 * own look in Arabic. One wrapper means the height, the border, the focus ring,
 * the placeholder and the clear affordance cannot drift apart from page to
 * page, and the direction is handled once instead of per call site.
 *
 * react-select is the React implementation of the Select2 behaviour these
 * pages need: type part of a name, arrow up and down, Enter to choose, Escape
 * to close. jQuery's Select2 itself does not belong in this app.
 *
 * The menu is capped and scrolls inside itself: on a phone an uncapped menu ran
 * the height of the screen and covered the page under it.
 */
export default function SelectField({
    inputId,
    label,
    value,
    options,
    onChange,
    placeholder,
    isSearchable = true,
    isClearable = false,
    isDisabled = false,
    maxMenuHeight = 280,
    className = '',
    ariaLabel,
}) {
    const wrapper = useRef(null);
    const list = Array.isArray(options) ? options : [];

    // An option whose value is the empty string is a real choice - "all
    // departments", "choose a course" - so it is matched like any other, and
    // the placeholder only shows when nothing is chosen at all.
    const chosen = list.find((option) => option.value === value) || null;

    // A menu that opens near the bottom of a phone screen sits under the
    // on-screen keyboard. Opening it scrolls the control back into view, and
    // menuPlacement="auto" flips the menu above the control when there is no
    // room below.
    const keepInView = () => {
        const control = wrapper.current && wrapper.current.querySelector('.fp-select__control');

        if (control && typeof control.scrollIntoView === 'function') {
            control.scrollIntoView({block: 'nearest', behavior: 'smooth'});
        }
    };

    return (
        <div className={`fp-select${className ? ` ${className}` : ''}`} ref={wrapper}>
            {label && (
                <span className="fp-select__label" id={inputId ? `${inputId}-label` : undefined}>
                    {label}
                </span>
            )}
            <Select
                inputId={inputId}
                classNamePrefix="fp-select"
                options={list}
                value={chosen}
                onChange={(option) => onChange(option ? option.value : '')}
                placeholder={placeholder}
                isSearchable={isSearchable}
                isClearable={isClearable}
                isDisabled={isDisabled}
                blurInputOnSelect
                maxMenuHeight={maxMenuHeight}
                menuPlacement="auto"
                menuShouldScrollIntoView
                onMenuOpen={keepInView}
                aria-label={ariaLabel || label}
                aria-labelledby={!ariaLabel && label && inputId ? `${inputId}-label` : undefined}
            />
        </div>
    );
}
