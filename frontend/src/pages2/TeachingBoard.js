import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table';
import PagedTable from "../components/PagedTable";
import Navbar from "../Navbar/Horizontal";
import Navbar2 from "../Navbar/Vertical2/Navbar2";

// Who teaches at the faculty: the doctors and the teaching assistants, with the
// role the doctors' degree gives them. The data has no department for a person,
// so the board does not show one rather than inventing it.
export default class TeachingBoard extends Component {
    state = {
        doctors: [],
        assistants: [],
        search: "",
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
        if (this.state.loading) {
            return <h4 className="p-4">Loading the teaching board...</h4>
        }

        if (this.state.error) {
            return (
                <React.Fragment>
                    <Navbar/>
                    <div className="container">
                        <div className="chart-state chart-state--failed">
                            The teaching board could not be loaded. Check that the API is running and try again.
                        </div>
                    </div>
                    <Navbar2/>
                </React.Fragment>
            )
        }

        const doctors = this.state.doctors.filter(item => this.matches(item, item.DrName, item.email));
        const assistants = this.state.assistants.filter(item => this.matches(item, item.TAName, item.Email));

        return (
            <React.Fragment>
                <Navbar/>
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12">
                            <h3 className="mt-4 mb-3">Teaching Board</h3>
                            <p className="text-muted">
                                Everyone who teaches at the faculty, and the role their degree gives them.
                            </p>
                            <input
                                type="search"
                                className="form-control mb-4"
                                style={{maxWidth: '420px'}}
                                placeholder="Search by name or email"
                                value={this.state.search}
                                onChange={e => this.setState({search: e.target.value})}
                            />

                            <h5 className="mb-3">Doctors ({doctors.length})</h5>
                            <PagedTable rows={doctors}>{rows => (
                                <Table striped bordered hover responsive="sm">
                                    <thead>
                                    <tr style={{backgroundColor: '#5C66D0'}}>
                                        <th>Name</th>
                                        <th>Role</th>
                                        <th>Email</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {rows.map(item => (
                                        <tr key={`dr-${item.DrID}`}>
                                            <td>{item.DrName}</td>
                                            <td>{item.MasterDegree || "Not recorded"}</td>
                                            <td>{item.email}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </Table>
                            )}</PagedTable>

                            <h5 className="mt-5 mb-3">Teaching Assistants ({assistants.length})</h5>
                            <PagedTable rows={assistants}>{rows => (
                                <Table striped bordered hover responsive="sm">
                                    <thead>
                                    <tr style={{backgroundColor: '#5C66D0'}}>
                                        <th>Name</th>
                                        <th className="text-end">Office hours</th>
                                        <th>Email</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {rows.map(item => (
                                        <tr key={`ta-${item.TAID}`}>
                                            <td>{item.TAName}</td>
                                            <td className="text-end">{item.OfficeHours}</td>
                                            <td>{item.Email}</td>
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
