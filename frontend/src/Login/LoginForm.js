import API_BASE from '../api';
import './LoginForm.css'
import React, {useState} from 'react'
import axios from 'axios';
import {useNavigate} from 'react-router-dom';

/* in Profile page :
const {users} = useParams();
    let history = useNavigate();

    const usersss = localStorage.getItem('users');

    const logout = () =>
    {
        localStorage.removeItem("users")
        history.push("/");
    }

/*
    const LoginForm = () => {
      const [email, setEmail] = React.useState('');
      const [password, setPassword] = React.useState('');

      async function login() {
        console.warn(email, password);
        let item = { email, password };
        let result = await fetch(`${API_BASE}/api/login`, {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(item)
        });
        result = await result.json();
        localStorage.setItem("users", JSON.stringify(result))
      }


/*function LoginForm (){
  const [loginInput, setLogin] = useState({
    email:'',
    password:'',
  });


  const handleInput = (e) =>{
    e.persist();
    setLogin({...loginInput, [e.target.name]:e.target.value});
  }

  const loginSubmit = (e) =>{
    e.perventDefault();


    const data = {
      email:loginInput.email,
      password:loginInput.password,
    }

    axios.post(`${API_BASE}/api/login`,data).then(res => {

    });
  }
*/
//<script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
const LoginForm = () => {

    const [user, setUser] = useState({
        email: "",
        password: "",
        DrName: "",
        MasterDegree: "",
        GraduationYear: "",
        Description: "",
        Department: "",
        Gender: "",
        // CourseID:""
    });
    // const [course, setCourse] = useState({
    //     CourseID: ""
    //
    // });
// ,DrName, MasterDegree, GraduationYear, Description, Department,Gender
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const {email, password} = user;
    const onInputChange = e => {
        setUser({...user, [e.target.name]: e.target.value});
    };
    const navigate = useNavigate();

    const signIn = () => {
        setError('');

        if (user.email === '') {
            setError('Enter your email address.');
            return;
        }

        if (user.password === '') {
            setError('Enter your password.');
            return;
        }

        axios.post(`${API_BASE}/api/login`, user).then(response => {
            console.log(response);
            if (response.data==="Username or Password is not matched"){
                setError('That email and password do not match an account.');
            }
            else{
                // setMsg(response.data);
                // localStorage.setItem("Courses", response.data.courses);
                // localStorage.setItem("Courses", response.data.course[0].CourseName); //we will use it to navigate to dashboard and then use it
                // localStorage.setItem("Course", response.data.course2[1].CourseName);
                // The API's only credential: every report and dashboard call
                // needs it, and the wrapper in api.js attaches it.
                localStorage.setItem("token", response.data.token);
                localStorage.setItem("email", response.data.user.email);
                localStorage.setItem("drName", response.data.user.DrName);
                localStorage.setItem("drId", response.data.user.DrID);
                localStorage.setItem("Department", response.data.Department || "");
                localStorage.setItem("Description", response.data.user.Description);
                localStorage.setItem("MasterDegree", response.data.user.MasterDegree);
                localStorage.setItem("GraduationYear", response.data.user.GraduationYear);
                localStorage.setItem("Gender", response.data.user.Gender);
                // localStorage.setItem("preformance2", response.data.per2);

                var c = [response.data.courses];
                console.log(c);
                for (let i = 0; i < response.data.courses.length; i++) {
                    // console.log(c.length);
                    localStorage.setItem("c", JSON.stringify(c));
                }

                // for (let j = 0; j < i; j++) {
                //     for(let k=0;k<j;k++){
                //         var c3 = [response.data.courses[k+1]];
                //         // let mm=JSON.parse(localStorage.getItem("c"));
                //         localStorage.setItem("c2", JSON.stringify(c3));
                //     }
                // }
                console.log(JSON.parse(localStorage.getItem("c")));
                // console.log(JSON.parse(localStorage.getItem("c2")));

                // var i=0;
                // for (; ;) {
                //     if(response.data.courses.length){
                //         localStorage.setItem('Courses', response.data.courses[i]);
                //     }
                //     i++;
                // }
                // const usersss = localStorage.getItem('users');
                // const Email=localStorage.getItem('email');
                // const drname=localStorage.getItem('drName');
                // const id=localStorage.getItem('drId');
                // const Desc=localStorage.getItem('Description');
                // const MDegree=localStorage.getItem('MasterDegree');
                // const GradYear=localStorage.getItem('GraduationYear');
                // const gender=localStorage.getItem('Gender');

                navigate("/showProfile");
                //     {state:{
                //     email:Email,drName:drname,drID:id,description:Desc,masterDegree:MDegree,graduationYear:GradYear,gend:gender
                // }}
            }

        }).catch((error) => {
            if (error.response && error.response.status === 401) {
                setError('That email and password do not match an account.');
            } else {
                setError('The server did not answer. Check that the API is running.');
            }
        });


        // axios.post("http://127.0.0.1:8000/api/getCourse", course).then(response => {
        //     console.log(response.data);
        //     // setMsg(response.data);
        //     // localStorage.setItem("Courses", response.data.CourseID);
        //
        // });
    }

    return (

        <div className="form-content-right">
            <form className="form" onSubmit={(e) => { e.preventDefault(); signIn(); }}>
                <h1>Sign in</h1>

                <div className="form-inputs">
                    <label className="form-label" htmlFor="signin-email">Email</label>
                    <input id="signin-email" type="email" name="email" value={email}
                           onChange={e => onInputChange(e)}
                           className='form-input'
                           placeholder='i.ahmed@fci-cu.edu.eg'
                           autoComplete="username"
                    />
                </div>

                <div className="form-inputs">
                    <label className="form-label" htmlFor="signin-password">Password</label>
                    <div className="form-password">
                        <input id="signin-password" type={showPassword ? 'text' : 'password'}
                               name="password" value={password}
                               onChange={e => onInputChange(e)}
                               className='form-input'
                               placeholder='Your password'
                               autoComplete="current-password"
                        />
                        <button type="button" className="form-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                {error !== '' && <p className="form-error" role="alert">{error}</p>}

                <button type="submit" className='form-input-btn'>
                    Sign in
                </button>
            </form>
        </div>
    )
}
export default LoginForm