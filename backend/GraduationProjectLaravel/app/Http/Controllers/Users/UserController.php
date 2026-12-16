<?php


namespace App\Http\Controllers\Users;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Models\course;
use App\Models\Doctor;
use App\Models\studentfacttable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;
//use Illuminate\Database\Eloquent\Collection\length;
//use Session;
//use Illuminate\Support\Facades\Session;
//use phpDocumentor\Reflection\Types\Integer;

//use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    /**
     * Sign in.
     *
     * The credential this hands back is the session cookie, not a token: the
     * SPA keeps nothing, and the cookie is httpOnly, so a script injected into
     * the page cannot read it. Every later call from that browser carries it,
     * and auth:sanctum reads the doctor out of the session.
     *
     * A bearer token is still accepted by the API for scripts and for the test
     * suite, but it is not issued here: a token in the sign-in body would be a
     * token in JavaScript, which is the thing this change is removing.
     *
     * @param  \Illuminate\Http\Request  $req
     * @return \Illuminate\Http\JsonResponse
     */
    public function login(LoginRequest $req)
    {
        $user = Doctor::where('email', $req->email)->first();

        // Checked before anything is read from $user, and the same answer for
        // "no such address" and "wrong password": the reply must not say which
        // addresses the college has.
        if (! $user || ! Hash::check($req->password, $user->password)) {
            return response()->json([
                'status' => 401,
                'message' => 'Username or Password is not matched',
            ], 401);
        }

        // The route starts the session (routes/api.php), so there is always one
        // to sign in to. A request from the app's own page also had it started
        // by Sanctum, together with the CSRF check.
        Auth::guard('doctor')->login($user);

        // A new session id and a new CSRF token for the signed-in session: an
        // id the browser held before signing in cannot be used to ride this
        // session, and the login answer carries the new token's cookie.
        $req->session()->regenerate();

        // The courses this doctor teaches, however many there are. Read after
        // the sign-in is accepted, so a refused attempt costs one password
        // check and no query over the fact table.
        $data = studentfacttable::select('courses.CourseName')
            ->distinct()
            ->join("courses", "studentfacttables.CourseID", "=", "courses.CID")
            ->join("doctors", "studentfacttables.DoctorID", "=", "doctors.DrID")
            ->where("doctors.DrID", $user->DrID)
            ->get();

        // The department the doctor belongs to, by name. It travels with the
        // sign-in response because the profile page reads the doctor from what
        // the sign-in stored.
        $department = null;
        if ($user->DepartmentID) {
            $department = DB::table('departments')
                ->where('Dep_code', $user->DepartmentID)
                ->value('DepartementName');
        }

        return response()->json([
            'status' => 200,
            'user' => $user,
            'Department' => $department,
            'courses' => $data,
        ]);
    }

    /**
     * Sign out: the session and the cookie are gone, and any bearer token the
     * request arrived with stops working too.
     *
     * Only the token that arrived is deleted, so signing out on one machine
     * does not sign the same doctor out everywhere.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function logout(Request $request)
    {
        $user = $request->user();

        // A session resolves to a transient token that has no row of its own;
        // only a token that came in the Authorization header has one to delete.
        if ($user && $user->currentAccessToken() instanceof PersonalAccessToken) {
            $user->currentAccessToken()->delete();
        }

        Auth::guard('doctor')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['status' => 200, 'loggedOut' => true]);
    }

}

//$instances = (array) $db->loadObjectList('id', 'KunenaForumCategory');
//
//foreach ($instances as &$instance)
//{
//    $instance = new KunenaForumCategory(array('id'=>$instance->id));
//    $instance->load();
//}
//    public function show(Request $request){
//        $val=$request->session()->get('doctor');
//        return $val;
//
//    }
//    public function showProfile(Request $request){
//        $email="JeroenOerlemans @fci-cu.edu.eg";
////        $email=$request->session()->get('doctor');
////        dd($email);
//        $data=DB::table('doctors')->where('email','=',$email)->get();
////        print($data);
////        dd($data);
//        return response()->json([
//            'status'=> 200,
//            'Doctor'=>$data,
//        ]);
////    }
//    }
//}
//const usersss = localStorage.getItem('users');
//
//const logout = () =>
//    {
//        localStorage.removeItem("users")
//        history.push("/");
//    }
