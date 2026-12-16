import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import axios from 'axios';
import YearReport from './YearReport';

jest.mock('axios');

// The six year pages are one component now, so what is worth testing is the one
// thing that used to differ between them: the year the prop carries reaches the
// API, and the answer is read back under the year's own key and column names.
function answerFor(year) {
    axios.get.mockImplementation((url) => {
        if (url.endsWith(`/api/Reports/Year${year}`)) {
            return Promise.resolve({
                status: 200,
                data: {
                    [`Year${year}`]: [{
                        course_name: `Course ${year}`,
                        [`StudentPerformanceIn${year}`]: 61.5,
                        [`TAPerformanceIn${year}`]: 72,
                        [`DRPerformanceIn${year}`]: 80,
                    }],
                    total: 1,
                    page: 1,
                    last_page: 1,
                },
            });
        }

        return Promise.resolve({
            status: 200,
            data: {[`AverageYear${year}`]: [{DRScore: 80, TAScore: 72}]},
        });
    });
}

test('asks for the year it was given, and shows that year\'s rows', async () => {
    answerFor(2022);

    render(<MemoryRouter><YearReport year={2022}/></MemoryRouter>);

    expect(await screen.findByText('Course 2022')).toBeInTheDocument();
    expect(screen.getByText('61.50')).toBeInTheDocument();

    expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/Reports/Year2022'), expect.anything());
    expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/Reports/AverageYear2022'));

    // and no other year's report was asked for
    expect(axios.get).not.toHaveBeenCalledWith(
        expect.stringContaining('/Year2017'), expect.anything());
});

test('says so when the report cannot be loaded', async () => {
    axios.get.mockRejectedValue(new Error('the API is down'));

    render(<MemoryRouter><YearReport year={2019}/></MemoryRouter>);

    expect(await screen.findByText(/could not be loaded/)).toBeInTheDocument();
});
