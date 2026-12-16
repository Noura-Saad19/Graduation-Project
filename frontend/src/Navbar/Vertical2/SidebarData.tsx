import React from 'react';
import * as FaIcons from 'react-icons/fa';
import * as AiIcons from 'react-icons/ai';
import * as IoIcons from 'react-icons/io';
import * as RiIcons from "react-icons/ri";


export type SidebarItem = {
  title: string;
  path: string;
  icon: React.ReactNode;
  cName: string;
  iconOpened?: React.ReactNode;
  iconClosed?: React.ReactNode;
  subNav?: SidebarItem[];
};

export const SidebarData: SidebarItem[] = [

  // {
  //   title: localStorage.getItem('drName'),
  //   path: '/showProfile',
  //   icon: <AiIcons.AiOutlineUser style={{fontSize: '20px'}}/>,
  //   cName: 'nav-user'
  // },
  {
    title: 'Home',
    path: '/showProfile',
    icon: <AiIcons.AiFillHome style={{fontSize: '18px'}}/>,
    cName: 'nav-text'
  },
  {
    title: 'Report 1',
    path: '/Doctor' ,
    icon: <IoIcons.IoIosPaper style={{fontSize: '18px'}} />,
    cName: 'nav-text',
  },
  {
    title: 'Report 2',
    path: '/Doctor2' ,
    icon: <IoIcons.IoIosPaper style={{fontSize: '18px'}} />,
    cName: 'nav-text',
    // iconClosed: <RiIcons.RiArrowDownSFill />,
    // iconOpened: <RiIcons.RiArrowUpSFill />,

    // subNav: [
    //   {
    //     title: "Report1",
    //     path: "/Reports/Report1",
    //     icon: <IoIcons.IoIosPaper />,
    //     cName: "sub-nav",
    //   },
    //   {
    //     title: "Report2",
    //     path: "/Reports/Report2",
    //     icon: <IoIcons.IoIosPaper />,
    //     cName: "sub-nav",
    //   },
    // ],
  },




  {
    title: 'Teaching Board',
    path: '/TeachingBoard',
    icon: <IoIcons.IoMdPeople style={{fontSize: '20px'}} />,
    cName: 'nav-text'
  },
 
];