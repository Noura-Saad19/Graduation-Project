import {appUrl} from "../../appPaths";
import React from 'react';
import {homeForRole} from '../../roles';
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
import {useI18n} from '../../i18n';
import LanguageSwitch from '../../components/LanguageSwitch';
const Navbar = () => {
  const {t} = useI18n();
  return (
    <>
      <Nav>
        <NavLink to='/'>
        <img style={{ width:'122px'}}src={fpauslogo} />
        </NavLink>
        <NavMenu>
        <NavLink to={homeForRole(localStorage.getItem('role'))} activeStyle>
            {t('header.dashboard', 'Dashboard')}
          </NavLink>
        <NavLink to='/SendEmail/contact' activeStyle>
            {t('header.sendEmail', 'Send Email')}
          </NavLink>
          <NavLink to='/about' activeStyle>
            {t('header.about', 'About Us')}
          </NavLink>
          <LanguageSwitch/>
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
            <a href={appUrl('/Logout')} aria-label={t('header.signOut', 'Sign out')}>
                <IoMdLogOut style={{fontSize: '20px',  color:'#555'}}/>
            </a>
          </span>
        </NavMenu>
      </Nav>
    </>
  );
};
export default Navbar;