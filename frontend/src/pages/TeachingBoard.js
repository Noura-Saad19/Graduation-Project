import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table';
import PagedTable from "../components/PagedTable";
import Navbar from "../Navbar/Horizontal/Navbar";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {withI18n} from "../i18n";
import SelectField from '../components/SelectField';

// Who teaches at the faculty: the doctors and the teaching assistants, with the
// department each of them belongs to and the role the doctors' degree gives them.
class TeachingBoard extends Component {
    state = {
        doctors: [],
        assistants: [],
        search: "",
        department: "",
        loading: true,
        error: false,
    }

    async componentDidMount() {
        try {
            const res = await axios.get(`${API_BASE}/api/TeachingBoard/members`);
            this.setState({
                doctors: res.data.Doctors || [],
                assistants: res.data.Assistants || [],
                loading: false,
            });
        } catch (e) {
            this.setState({error: true, loading: false});
        }
    }

    matches(person, name, email) {
        const term = this.state.search.trim().toLowerCase();
        if (!term) {
            return true;
        }
        return String(name || "").toLowerCase().includes(term)
            || String(email || "").toLowerCase().includes(term);
    }

    render() {
        const {t} = this.props.i18n;

        if (this.state.loading) {
            return <h4 className="p-4">{t('teachingBoard.loading', 'Loading the teaching board...')}</h4>
        }

        if (this.state.error) {
            return (
                <React.Fragment>
                    <Navbar/>
                    <div className="container">
                        <div className="chart-state chart-state--failed">
                            {t('teachingBoard.error', 'The teaching board could not be loaded. Check that the API is running and try again.')}
                        </div>
                    </div>
                    <Navbar2/>
                </React.Fragment>
            )
        }

        const inDepartment = item => !this.state.department || item.Department === this.state.department;
        const doctors = this.state.doctors
            .filter(item => this.matches(item, item.name, item.email) && inDepartment(item));
        const assistants = this.state.assistants
            .filter(item => this.matches(item, item.name, item.email) && inDepartment(item));
        const departments = [...new Set(this.state.doctors
            .concat(this.state.assistants)
            .map(item => item.Department)
            .filter(Boolean))].sort();

        return (
            <React.Fragment>
                <Navbar/>
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12">
                            <h3 className="mt-4 mb-3">{t('teachingBoard.title', 'Teaching Board')}</h3>
                            <p className="text-muted">
                                {t('teachingBoard.subtitle', 'Everyone who teaches at the faculty, and the role their degree gives them.')}
                            </p>
                            <p className="teaching-board__note">
                                {t('teachingBoard.note', 'This board is the same for every account, on purpose: it lists the staff who teach and where, which is a directory rather than student data. The reports are what change with the role; this page does not.')}
                            </p>
                            <div className="d-flex flex-wrap gap-2 mb-4">
                                <input
                                    type="search"
                                    className="form-control"
                                    style={{maxWidth: '420px'}}
                                    placeholder={t('teachingBoard.search', 'Search by name or email')}
                                    value={this.state.search}
                                    onChange={e => this.setState({search: e.target.value})}
                                />
                                <div style={{minWidth: '220px'}}>
                                    <SelectField
                                        inputId="board-department"
                                        value={this.state.department}
                                        options={[{value: '', label: t('teachingBoard.allDepartments', 'All departments')}].concat(
                                            departments.map(name => ({value: name, label: name}))
                                        )}
                                        onChange={value => this.setState({department: value})}
                                        ariaLabel={t('teachingBoard.allDepartments', 'All departments')}
                                        isSearchable={false}
                                    />
                                </div>
                            </div>

                            <h5 className="mb-3">{t('teachingBoard.doctors', 'Doctors ({count})', {count: doctors.length})}</h5>
                            <PagedTable rows={doctors}>{rows => (
                                <Table striped bordered hover responsive="sm">
                                    <thead>
                                    <tr style={{backgroundColor: '#5C66D0'}}>
                                        <th>{t('common.name', 'Name')}</th>
                                        <th>{t('common.department', 'Department')}</th>
                                        <th>{t('common.role', 'Role')}</th>
                                        <th>{t('common.email', 'Email')}</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {rows.map(item => (
                                        <tr key={`dr-${item.id}`}>
                                            <td>{item.name}</td>
                                            <td>{item.Department || t('teachingBoard.notRecorded', 'Not recorded')}</td>
                                            <td>{item.master_degree || t('teachingBoard.notRecorded', 'Not recorded')}</td>
                                            <td>{item.email}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </Table>
                            )}</PagedTable>

                            <h5 className="mt-5 mb-3">{t('teachingBoard.assistants', 'Teaching Assistants ({count})', {count: assistants.length})}</h5>
                            <PagedTable rows={assistants}>{rows => (
                                <Table striped bordered hover responsive="sm">
                                    <thead>
                                    <tr style={{backgroundColor: '#5C66D0'}}>
                                        <th>{t('common.name', 'Name')}</th>
                                        <th>{t('common.department', 'Department')}</th>
                                        <th>{t('teachingBoard.officeHours', 'Office hours')}</th>
                                        <th>{t('common.email', 'Email')}</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {rows.map(item => (
                                        <tr key={`ta-${item.id}`}>
                                            <td>{item.name}</td>
                                            <td>{item.Department || t('teachingBoard.notRecorded', 'Not recorded')}</td>
                                            <td>{item.office_hours}</td>
                                            <td>{item.email}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </Table>
                            )}</PagedTable>
                        </div>
                    </div>
                </div>
                <Navbar2/>
            </React.Fragment>
        )
    }
}

export default withI18n(TeachingBoard);
