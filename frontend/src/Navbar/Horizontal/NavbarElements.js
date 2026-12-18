import { NavLink as Link } from 'react-router-dom';
import styled from 'styled-components';

/* The top bar.
 *
 * It used to clear the sidebar by measuring its own padding from the full
 * window, which put the logo underneath the sidebar in one direction and a
 * screen's width away from it in the other. The offset is a logical padding now:
 * the bar starts where the sidebar ends, in both languages. */
export const Nav = styled.nav`
  background: #E5E5E5;
  min-height: 72px;
  /* Three zones, in the order the reader's language puts them: the brand at the
     start, the links beside it, and the controls pinned to the far edge. A grid
     with a flexible middle column keeps the trailing control at the inline-end
     at every width, whatever the logo or the links measure, instead of letting
     it follow the brand across the bar. */
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 1.25rem;
  padding-block: 0.5rem;
  padding-inline-start: calc(var(--sidebar-width, 250px) + 1.5rem);
  padding-inline-end: 1.25rem;
  z-index: 10;

  @media screen and (max-width: 900px) {
    padding-inline-start: 4.25rem;
    padding-inline-end: 0.75rem;
    column-gap: 0.5rem;
  }

  @media screen and (max-width: 560px) {
    padding-inline-start: 4.4rem;
    padding-inline-end: 0.5rem;
    column-gap: 0.35rem;
  }
`;

export const NavLink = styled(Link)`
  color: #363657;
  display: flex;
  align-items: center;
  text-decoration: none;
  padding-inline: 0.85rem;
  height: 100%;
  font-weight: 500;
  cursor: pointer;
  &.active {
    color: #15cdfc;
  }
  &:hover {
    color: #5c66d0;
  }
`;

export const NavMenu = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;

  @media screen and (max-width: 768px) {
    display: none;
  }
`;

export const NavBtn = styled.nav`
  display: flex;
  align-items: center;
`;

export const NavBtnLink = styled(Link)`
  border-radius: 4px;
  background: #256ce1;
  padding: 10px 22px;
  color: #fff;
  outline: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  text-decoration: none;
  &:hover {
    transition: all 0.2s ease-in-out;
    background: #fff;
    color: #010606;
  }
`;
