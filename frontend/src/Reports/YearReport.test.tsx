import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import axios from 'axios';
import YearReport from './YearReport';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// The six year pages are one component, so what is worth testing is the one
// thing that used to differ between them: the year the prop carries reaches the
// API in the address, and the answer is read back by the names the API answers
// with - which no longer carry a year.
function answerFor(year: number) {
    mockedAxios.get.mockImplementation((url) => {
        if (url.endsWith(`/api/Reports/year/${year}`)) {
            return Promise.resolve({
                status: 200,
                data: {
                    status: 200,
                    year,
                    rows: [{
                        course_name: `Course ${year}`,
                        year,
                        student_performance: 61.5,
                        ta_performance: 72,
                        dr_performance: 80,
                    }],
                    total: 1,
                    page: 1,
                    per_page: 50,
                    last_page: 1,
                },
            });
        }

        return Promise.resolve({
            status: 200,
            data: {status: 200, year, totals: [{dr_score: 80, ta_score: 72, year}]},
        });
    });
}

test('asks for the year it was given, and shows that year\'s rows', async () => {
    answerFor(2022);

    render(<MemoryRouter><YearReport year={2022}/></MemoryRouter>);

    expect(await screen.findByText('Course 2022')).toBeInTheDocument();
    expect(screen.getByText('61.50')).toBeInTheDocument();
    expect(screen.getByText('Dr Score = 80.00 %')).toBeInTheDocument();
    expect(screen.getByText('TA Score = 72.00 %')).toBeInTheDocument();

    expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/Reports/year/2022'), expect.anything());
    expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/Reports/average-year/2022'));

    // and no other year's report was asked for
    expect(axios.get).not.toHaveBeenCalledWith(
        expect.stringContaining('/2017'), expect.anything());
});

test('says so when the report cannot be loaded', async () => {
    mockedAxios.get.mockRejectedValue(new Error('the API is down'));

    render(<MemoryRouter><YearReport year={2019}/></MemoryRouter>);

    expect(await screen.findByText(/could not be loaded/)).toBeInTheDocument();
});

test('says so when the year is one the API does not have', async () => {
    // A year outside the range the reports cover is a 404 from the API.
    mockedAxios.get.mockRejectedValue(Object.assign(new Error('Not Found'), {
        response: {status: 404, data: {status: 404}},
    }));

    render(<MemoryRouter><YearReport year={2018}/></MemoryRouter>);

    expect(await screen.findByText(/could not be loaded/)).toBeInTheDocument();
});
