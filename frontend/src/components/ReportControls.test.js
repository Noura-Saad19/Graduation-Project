import {fireEvent, render, screen} from '@testing-library/react';
import ExportLinks from './ExportLinks';
import ServerPager from './ServerPager';
import API_BASE from '../api';

jest.mock('axios');

test('keeps the current year in each export link', () => {
    render(<ExportLinks report="year" year={2019}/>);
    const base = `${API_BASE}/api/Reports/year/2019`;

    expect(screen.getByRole('link', {name: 'Excel (.xlsx)'})).toHaveAttribute('href', `${base}/export.xlsx`);
    expect(screen.getByRole('link', {name: 'PDF'})).toHaveAttribute('href', `${base}/export.pdf`);
    expect(screen.getByRole('link', {name: 'CSV'})).toHaveAttribute('href', `${base}/export.csv`);
    expect(screen.getByRole('link', {name: 'Print'})).toHaveAttribute('href', `${base}/print`);
});

test('requests the next page on the server and disables jumps before the first page', () => {
    const onGo = jest.fn();
    render(<ServerPager page={1} lastPage={3} total={101} perPage={50} onGo={onGo}/>);

    expect(screen.getByText('1-50 of 101')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Previous'})).toBeDisabled();
    fireEvent.click(screen.getByRole('button', {name: 'Next'}));
    expect(onGo).toHaveBeenCalledWith(2);
});
