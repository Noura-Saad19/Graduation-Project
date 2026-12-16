import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import axios from 'axios';
import FailedStudentsReport from './FailedStudentsReport';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// The six FailedStudent20xx pages are one component now. What used to differ
// between them is the year in the address, so that is what is worth testing,
// along with the field names the API answers with.
function answerFor(year: number) {
    mockedAxios.get.mockResolvedValue({
        status: 200,
        data: {
            status: 200,
            year,
            students: [{
                full_name: `Student of ${year}`,
                final_grade: 42,
                course_name: 'Algorithms',
                year,
                credit_hours: 3,
            }],
            total: 1,
            page: 1,
            per_page: 50,
            last_page: 1,
        },
    });
}

test('asks for the year it was given, and shows that year\'s students', async () => {
    answerFor(2019);

    render(<MemoryRouter><FailedStudentsReport year={2019}/></MemoryRouter>);

    expect(await screen.findByText('Student of 2019')).toBeInTheDocument();
    expect(screen.getByText('Algorithms')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('1-1 of 1')).toBeInTheDocument();

    expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/Reports/failed-students/2019'), expect.anything());

    // and no other year's report was asked for
    expect(axios.get).not.toHaveBeenCalledWith(
        expect.stringContaining('/2020'), expect.anything());
});

test('says so when the report cannot be loaded', async () => {
    mockedAxios.get.mockRejectedValue(new Error('the API is down'));

    render(<MemoryRouter><FailedStudentsReport year={2021}/></MemoryRouter>);

    expect(await screen.findByText(/could not be loaded/)).toBeInTheDocument();
});
