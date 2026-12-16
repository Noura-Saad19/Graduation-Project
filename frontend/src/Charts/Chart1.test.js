import {render, screen} from '@testing-library/react';
import axios from 'axios';
import Chart1 from './Chart1';

jest.mock('axios');
jest.mock('recharts', () => ({
    ResponsiveContainer: ({children}) => <div>{children}</div>,
    LineChart: ({data}) => <ol>{data.map(point => <li key={point.name}>{point.name}: {point.uv}</li>)}</ol>,
    Line: () => null,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
}));

test('plots all GPA years in order using their decimal values', async () => {
    axios.get.mockResolvedValue({data: {chart1: [
        {StudentYears: 2021, StudentGPAs: '2.498'},
        {StudentYears: 2017, StudentGPAs: 2.482},
    ]}});
    render(<Chart1/>);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    await screen.findByText('2017: 2.482');
    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual(['2017: 2.482', '2021: 2.498']);
});

test('the chart says what it plots and keeps the full GPA scale', async () => {
    axios.get.mockResolvedValue({data: {chart1: [
        {StudentYears: 2017, StudentGPAs: '2.5261'},
        {StudentYears: 2018, StudentGPAs: '2.5269'},
    ]}});
    render(<Chart1/>);
    expect(await screen.findByText('Average GPA by year')).toBeInTheDocument();
    expect(screen.getByText(/0 to 4 scale/)).toBeInTheDocument();
});
