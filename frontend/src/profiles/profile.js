import React from "react";
import { Route, Routes} from "react-router-dom";
import Navbar from "../Navbar/Horizontal";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import Home from "../pages";
import About from "../pages/about";
import {Report1, Report2, Reports} from "../pages2/Reports";
import TechnicalTeam from "../pages2/TechnicalTeam";
import AppWrapper from "../Login/AppWrapper";

// export default class Profile extends Component {
export default function Profile() {
// function Profile(){
//   async componentDidMount(){
//     // eslint-disable-next-line react-hooks/rules-of-hooks
//     // const [user, setUser] = useState({
//     //   email: "",
//     //   password: "",
//     //   DrName:"",
//     //   MasterDegree:"",
//     //   GraduationYear:"",
//     //   Description:"",
//     //   Department:""
//     //
//     // });
//     // // let history = useNavigate();   //lw content l page e5tfa fa shel de hysht8l
//     // const { email, password } = user;
//     // axios.post("http://127.0.0.1:8000/api/login", user).then(response => {
//     //   // console.log(response.data);
//     //   // setMsg(response.data);
//     //   localStorage.setItem("email", response.data.email);
//     //   localStorage.setItem("drName", response.data.DrName);
//     //   // history.push("/showProfile"); //hena hn-push eno yru7 ll profile
//     //   const usersss = localStorage.getItem('email');
//     //   const userss = localStorage.getItem('drName');
//     //   console.log(usersss);
//     //   console.log(userss);
//     //
//     // });
//
    // state={
    //     Doctor:[],
    //     loading:true
    //
    // }
    // const res= axios.get('http://127.0.0.1:8000/api/showProfile');
    // console.log(res)
    // if(res.status === 200)
    //         {
    //           this.setState({
    //             Doctor:res.data.Doctor,
    //             loading:false
    //           });
    //
    //         }
//
//
//   }
    // render(){
    //   const [data, setData] = useState([]);
    //   useEffect(() => {
    //   async function fetch() {
    //     const response = await fetch('http://127.0.0.1:8000/showProfile');
    //     const json = await response.json();
    //     setData(json);
    //   }
    //   fetch();
    // },[]);
    // const [loading, setLoading] = useState(true);
    //   const [students, setStudents] = useState([]);
    // useEffect(() => {
    //     // axios.get(`showProfile`).then(res=>{
    //     //     if(res.status === 200)
    //     //     {
    //     //         setStudents(res.data.students)
    //     //         setLoading(false);
    //     //     }
    //     // });
    // }, []);
    // console.warn("result",data)
//     useEffect(async ()=>{
//       let result= await fetch("http://127.0.0.1:8000/showProfile",{
//         mode: 'no-cors'})
//       let response= await result.json();
//       setData(response);
//     },[])
// console.warn("result",data)
// const [data, fetchUsers] = useState([])
//   const getData = () => {
//     fetch('http://127.0.0.1:8000/showProfile')
//       .then((res) => res.json())
//       .then((res) => {
//         console.log(res)
//         fetchUsers(res)
//       })
//   }
//   useEffect(() => {
//     getData()
//   }, [])
// if(this.state.loading)
// {
//     return <h4>Loading Doctor Data...</h4>
// }
    // const location = useLocation();
    // constructor(props){
    //     super(props);
    //     this.state = {
    //         course1:"",
    //         course2:""
    //     }
    //     this.handleClick = this.handleClick.bind(this);
    //     // this.setState=(this.handleClick);
    // }
    //
    //
    // handleClick(value){
    //     const Datas= {
    //         course1: value,
    //         // course2:value
    //     };
    //     console.log(Datas);
    //     console.log(Datas.course1);
    //     axios.post("http://127.0.0.1:8000/api/Dashboard/getCourses",Datas).then(response => {
    //         console.log(response.data);
    //         localStorage.setItem("TAper", response.data.TAper);
    //     });
    //     axios.post("http://127.0.0.1:8000/api/Dashboard/attendancePercentageForCourse",Datas).then(response => {
    //         console.log(response.data);
    //         localStorage.setItem("Attendper", response.data.Attendper);
    //     });
    //     axios.post("http://127.0.0.1:8000/api/Dashboard/studentPerformanceForCourse",Datas).then(response => {
    //         console.log(response.data);
    //         localStorage.setItem("Studentper", response.data.Studentper);
    //     });
    //
    // }


    return (

        // <>
        //
        //   <div>{location.state.email}</div>
        //
        // </>
        // <BrowserRouter>
        <React.Fragment>
            <Navbar/>
            <Routes>
                <Route path='/sendEmail' element={< Home/>}/>
                <Route path='/Login/AppWrapper' element={< AppWrapper/>}/>
                <Route path='/about' element={< About/>}/>
            </Routes>
            <div className="container w-75">
                {/* user & cover profile */}
                <div className="row ">
                    <div className="col-md-12 mb-5">

                        <img className="user_profile " src='/images/doctor.jpg' alt='User Profile'/>
                        {/*{*/}
                        {/*this.state.Doctor.map( (item) =>*/}
                        {/*    <><h4 className="user_name">{item.DrName}</h4>*/}
                        {/*    <h6 className="user_role">{item.MasterDegree}</h6></>*/}
                        {/*)*/}
                        {/*}*/}
                        <>
                            {/*onClick={ this.handleClick.bind(this,localStorage.getItem('drId'))}*/}
                            <h4 className="user_name " >{localStorage.getItem('drName')}</h4>
                            {/*{location.state.drName}</h4>*/}
                            <h4 className="user_role ">
                                {/*{location.state.masterDegree}*/}
                                {localStorage.getItem('MasterDegree')}
                            </h4></>
                    </div>
                </div>
                <div className="row mt-2 rounded">
                    <div className="col-md-12 ">
                        <img id="cover_profile" src="images/cover2.jpg" className='img-fluid shadow-4 mt-1'
                             alt='The cover of profile'/>
                    </div>
                </div>

                {/*<button type="button" className="btn btn-primary mt-4 d-flex ms-auto">Edit</button>*/}
                <div className="row mb-5 mt-5 shadow p-3 mb-5 bg-body rounded">
                    <div className="col-sm-12 ">
                        <div className="aboutProfile">
                            <div className="aboutProfile-content bg-white p-3">
                                <div className="row">
                                    <div className="col-md-6">
                                        <div className="title mb-4">
                                            <h5>About Me</h5>
                                        </div>
                                        <div className="aboutData">


                                            <div className="mb-3">
                                                <span className="name bgText">Full Name</span>
                                                <p className="pt-3 text-primary">
                                                    {/*    {*/}
                                                    {/*this.state.Doctor.map( (item) =>*/}
                                                    {/*<>{item.DrName}</>*/}
                                                    {/*)}*/}
                                                    <>
                                                        {localStorage.getItem('drName')}
                                                        {/*{location.state.drName}*/}
                                                    </>
                                                </p>

                                                <div className="about-underline border-primary border-bottom">

                                                </div>
                                            </div>
                                            <div className="mb-3">
                                                <span className="department bgText">Department</span>
                                                {(() => {

                                                    // if (location.state.drID <= 50 && location.state.drID > 0)
                                                    if (localStorage.getItem('drId') <= 50 && localStorage.getItem('drId') > 0) {
                                                        return (

                                                            <p className="pt-3 text-primary">
                                                                Computer Science</p>

                                                        )
                                                    } else if (localStorage.getItem('drId') > 50 && localStorage.getItem('drId') <= 100)

                                                        // else if (location.state.drID > 50 && location.state.drID <= 100)
                                                    {
                                                        return (

                                                            <p className="pt-3 text-primary">
                                                                Information System</p>

                                                        )
                                                    } else if (localStorage.getItem('drId') > 100 && localStorage.getItem('drId') <= 150) {
                                                        return (

                                                            <p className="pt-3 text-primary">
                                                                Information Technology</p>

                                                        )
                                                    } else if (localStorage.getItem('drId') > 150 && localStorage.getItem('drId') <= 200) {
                                                        return (

                                                            <p className="pt-3 text-primary">
                                                                Decision Support</p>

                                                        )

                                                    } else if (localStorage.getItem('drId') > 200 && localStorage.getItem('drId') <= 250) {

                                                        return (

                                                            <p className="pt-3 text-primary">
                                                                Artificial Intelligence </p>

                                                        )

                                                    } else {
                                                        return (
                                                            <p className="pt-3 text-primary">
                                                                Not Found</p>

                                                        )

                                                    }

                                                })()}

                                                {/*<p className="pt-3 text-primary">*/}
                                                {/*/!*  {*!/*/}
                                                {/*/!*this.state.Doctor.map( (item) =>*!/*/}
                                                {/*/!*<>{item.Department}</>*!/*/}
                                                {/*/!*)}*!/*/}
                                                {/*    <>{location.state.department}</>*/}
                                                {/*/!* Information System*!/*/}
                                                {/*</p>*/}
                                                <div className="about-underline border-primary border-bottom"></div>
                                            </div>
                                            <div className="mb-3">
                                                <span className="gender bgText">Gender</span>
                                                <p className="pt-3 text-primary">
                                                    {/*    {*/}
                                                    {/*this.state.Doctor.map( (item) =>*/}
                                                    {/*<>{item.Gender}</>*/}
                                                    {/*)}*/}
                                                    <>
                                                        {localStorage.getItem('Gender')}
                                                        {/*{location.state.gend}*/}
                                                    </>
                                                </p>
                                                <div className="about-underline border-primary border-bottom"></div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-6 pt-5">
                                        <div className="more">
                                            <div className="aboutData">
                                                <div className="mb-3">
                                                    <span className="email bgText">Email</span>
                                                    <p className="pt-3 text-primary">
                                                        {/*    {*/}
                                                        {/*this.state.Doctor.map( (item) =>*/}
                                                        {/*<>{item.email}</>*/}
                                                        {/*)}*/}
                                                        <>
                                                            {localStorage.getItem('email')}
                                                            {/*{location.state.email}*/}
                                                        </>

                                                    </p>
                                                    <div className="about-underline border-primary border-bottom"></div>
                                                </div>
                                                <div className="mb-3">
                                                    <span className="mDegree bgText">Master Degree</span>
                                                    <p className="pt-3 text-primary">
                                                        {/*    {*/}
                                                        {/*this.state.Doctor.map( (item) =>*/}
                                                        {/*<>{item.MasterDegree}</>*/}
                                                        {/*)}*/}
                                                        <>
                                                            {localStorage.getItem('MasterDegree')}
                                                            {/*{location.state.masterDegree}*/}
                                                        </>
                                                    </p>
                                                    <div className="about-underline border-primary border-bottom"></div>
                                                </div>
                                                <div className="mb-3">
                                                    <span className="gpYear bgText">Graduation year</span>
                                                    <p className="pt-3 text-primary">
                                                        {/*    {*/}
                                                        {/*this.state.Doctor.map( (item) =>*/}
                                                        {/*<>{item.GraduationYear}</>*/}
                                                        {/*)}*/}
                                                        <>
                                                            {/*{location.state.graduationYear}*/}
                                                            {localStorage.getItem('GraduationYear')}
                                                        </>
                                                    </p>
                                                    <div className="about-underline border-primary border-bottom"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Description */}

                <div className="row shadow p-3 mb-5 bg-body rounded">
                    <div className="col-sm-12">
                        <div className="title mb-4 bgText">
                            <h5>Description About Me</h5>
                        </div>
                        <div className="description">
                            <p id="userDescription" className="text-primary">

                                <>
                                    {localStorage.getItem('Description')}
                                    {/*{location.state.description}*/}

                                </>
                                {/*{*/}
                                {/*  this.state.Doctor.map( (item) =>*/}
                                {/*      <>{item.Description}</>*/}
                                {/*  )}*/}
                                {/*  I am a Professor and Director specialized in image processing*/}
                                {/*(My PHD Subject) and has more than 5 years of experience as*/}
                                {/*executive board member. Assist in designing image processing*/}
                                {/*system architectures and evaluating image processing*/}
                                {/*algorithms. Research and development of image processing*/}
                                {/*algorithms and realizing the designs on new product programs.*/}
                            </p>

                            {/* <label for="floatingTextarea">Comments</label> */}
                        </div>
                        {/* <div className="aboutData">
            <textarea
              class="text-secondary"
              placeholder=" I am a Professor and Director specialized in image processing
                (My PHD Subject) and has more than 5 years of experience as
                executive board member. Assist in designing image processing
                system architectures and evaluating image processing
                algorithms. Research and development of image processing
                algorithms and realizing the designs on new product programs."
            ></textarea>
          </div> */}
                    </div>
                </div>
            </div>
            <Navbar2/>
            <Routes>
                <Route path='/Reports' exact component={< Reports/>}/>
                <Route path='/Reports/Report1' exact component={< Report1/>}/>
                <Route path='/Reports/Report2' exact component={< Report2/>}/>
                <Route path='/TechnicalTeam' exact component={< TechnicalTeam/>}/>
            </Routes>
        </React.Fragment>
//</BrowserRouter>*/}
    );
    // }

}

// export default Profile;
