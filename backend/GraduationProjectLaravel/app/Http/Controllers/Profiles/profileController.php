<?php

namespace App\Http\Controllers\Profiles;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class profileController extends Controller
{

    public function showProfile(){
        $email="JeroenOerlemans @fci-cu.edu.eg";
//        $email=$request->session()->get('doctor');
//        dd($email);
        $data=DB::table('doctors')->where('email','=',$email)->get();
//        print($data);
//        dd($data);
        return response()->json([
            'status'=> 200,
            'Doctor'=>$data,
        ]);
    }

//public function showProfile(){
////    define("App\Http\Controllers\Profiles\usersss", localStorage . getItem('users'));
////    print_r(users);
////    dd();
////    $email="JeroenOerlemans @fci-cu.edu.eg";
//        $data=DB::table('doctors')->where("email",'=',session('doctor'))->get();
////        print($data);
////        dd($data);
////        where('email','=',$email)->get();
//        return response()->json([
//            'status'=> 200,
//            'Doctor'=>$data,
//        ]);
////    }
//}













    //'DataBase'=>DB::connection('sqlsrv2')->getDatabaseName(),

//    $databaseName = DB::connection('sqlsrv2')->getDatabaseName();
//    dd($databaseName);


//    $isExist = DB::connection('sqlsrv2')->table('UpdatedDoctors')->select("*")->where("email","=",$email)->exists();
//    if ($isExist) {
//        return response()->json([
//            'status'=> 200,
//            'Doctor'=>$isExist,
//            //'DataBase'=>DB::connection('sqlsrv2')->getDatabaseName(),
//        ]);
////        dd('Record is available.');
//
//    }else{
//        dd('Record is not available.');

//    public function editProfile(){
//        $email="JeroenOerlemans @fci-cu.edu.eg";
//        $data=DB::connection('sqlsrv2')->table('UpdateDoctors');
//    }
}
