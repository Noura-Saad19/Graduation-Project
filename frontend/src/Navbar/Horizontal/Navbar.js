import {appUrl} from "../../appPaths";
import React from 'react';
import fpauslogo from "./img-2.png";
import {
  Nav,
  NavLink,
  NavMenu
} 
from './NavbarElements';
import './nav.css';
import { FaSearch, FaBell} from 'react-icons/fa';
import { IoMdLogOut } from 'react-icons/io';
const Navbar = () => {
  return (
    <>
      <Nav>
        <NavLink to='/'>
        <img style={{ width:'122px'}}src={fpauslogo} />
        </NavLink>
        <NavMenu>
        <NavLink to='/Login/AppWrapper' activeStyle>
            Dashboard
          </NavLink>
        <NavLink to='/SendEmail/contact' activeStyle>
            Send Email
          </NavLink>
          <NavLink to='/about' activeStyle>
            About Us
          </NavLink>
          {/* Second Nav */}
          {/* <NavBtnLink to='/sign-in'>Sign In</NavBtnLink> */}
        </NavMenu>
        <NavMenu className='icons'>
          {/*<span className='1'>*/}
          {/*<a href="/search" >*/}
          {/*      <FaSearch style={{fontSize: '18px' , color:'#555'}}  />*/}
          {/* </a>*/}
          {/*</span>*/}
          {/*<span className='2'>*/}
          {/*<a href="/notifications">*/}
          {/*      <FaBell style={{fontSize: '18px',  color:'#555'}} />*/}
          {/*</a>*/}
          {/*</span>*/}
          <span>
            <a href={appUrl('/Logout')}>
                <IoMdLogOut style={{fontSize: '20px',  color:'#555'}}/>
            </a>
          </span>
        </NavMenu>
      </Nav>
    </>
  );
};
export default Navbar;