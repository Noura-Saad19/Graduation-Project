import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import axios from 'axios';
import TeachingBoard from './TeachingBoard';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

test('lists members of both kinds and filters them by department and name', async () => {
    mockedAxios.get.mockResolvedValue({data: {
        Doctors: [{id: 1, name: 'Test Doctor', email: 'doctor@example.test', Department: 'Computing', master_degree: 'Lecturer'}],
        Assistants: [{id: 2, name: 'Test Assistant', email: 'assistant@example.test', Department: 'Design', office_hours: 3}],
    }});
    render(<MemoryRouter><TeachingBoard/></MemoryRouter>);

    expect(await screen.findByText('Test Doctor')).toBeInTheDocument();
    expect(screen.getByText('Test Assistant')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox'), {target: {value: 'Design'}});
    expect(screen.queryByText('Test Doctor')).not.toBeInTheDocument();
    expect(screen.getByText('Test Assistant')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), {target: {value: 'nobody'}});
    expect(screen.queryByText('Test Assistant')).not.toBeInTheDocument();
});
