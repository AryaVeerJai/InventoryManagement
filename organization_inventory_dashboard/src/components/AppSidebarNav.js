import React, { useState } from "react";
import { NavLink } from 'react-router-dom'
import PropTypes from 'prop-types'

import SimpleBar from 'simplebar-react'
import 'simplebar-react/dist/simplebar.min.css'

import { CBadge, CNavLink, CSidebarNav, CCard, CCardBody, CButton, CCollapse } from '@coreui/react'

export const AppSidebarNav = ({ items, boqItems }) => {
  // console.log("Rendering AppSidebarNav with boqItems:", boqItems)
  const [openMenu, setOpenMenu] = useState(null)
  const navLink = (name, icon, badge, indent = false) => {
    return (
      <>
        {icon
          ? icon
          : indent && (
              <span className="nav-icon">
                <span className="nav-icon-bullet"></span>
              </span>
            )}
        {name && name}
        {badge && (
          <CBadge color={badge.color} className="ms-auto" size="sm">
            {badge.text}
          </CBadge>
        )}
      </>
    )
  }

  const navItem = (item, index, indent = false) => {
    const { component, name, badge, icon, ...rest } = item
    const Component = component
    return (
      <Component as="div" key={index}>
        {rest.to || rest.href ? (
          <CNavLink
            {...(rest.to && { as: NavLink })}
            {...(rest.href && { target: '_blank', rel: 'noopener noreferrer' })}
            {...rest}
          >
            {navLink(name, icon, badge, indent)}
          </CNavLink>
        ) : (
          navLink(name, icon, badge, indent)
        )}
      </Component>
    )
  }

  const navGroup = (item, index) => {
    const { component, name, icon, items, to, ...rest } = item
    const Component = component
    return (
      <Component compact as="div" key={index} toggler={navLink(name, icon)} {...rest}>
        {item.items?.map((item, index) =>
          item.items ? navGroup(item, index) : navItem(item, index, true),
        )}
      </Component>
    )
  }

  const toggleMenu = (menu) => {
    setOpenMenu((prev) => (prev === menu ? null : menu))
  }

  return (
    <CSidebarNav as={SimpleBar}>
      {items &&
        items.map((item, index) => (item.items ? navGroup(item, index) : navItem(item, index)))}
      {/* <CCard className="mb-3">
        <CCardBody>
          <CButton
            color="transparent"
            className="w-100 d-flex justify-content-between align-items-center"
            onClick={() => setOpen(!open)}
          >
            <span>Open Dropdown</span>
            <span>{open ? "▲" : "▼"}</span>
          </CButton>

          <CCollapse visible={open}>
            <div className="mt-3 border rounded p-3 bg-transparent">
              <p className="mb-2">Item 1</p>
              <p className="mb-2">Item 2</p>
              <p className="mb-0">Item 3</p>
            </div>
          </CCollapse>
        </CCardBody>
      </CCard> */}
    </CSidebarNav>
    // <CSidebarNav as={SimpleBar}>
    //   {/* Inventory */}
    //   <CCard className="mb-0 border-0 bg-transparent">
    //     <CCardBody className="p-0">
    //       <CButton
    //         color="transparent"
    //         className="w-100 d-flex justify-content-between align-items-center text-start"
    //         onClick={() => toggleMenu("inventory")}
    //       >
    //         <span>Inventory</span>
    //         <span>{openMenu === "inventory" ? "▲" : "▼"}</span>
    //       </CButton>

    //       <CCollapse visible={openMenu === "inventory"}>
    //         <div className="mt-2">
    //           {items?.map((item, index) =>
    //             item.items ? navGroup(item, index) : navItem(item, index)
    //           )}
    //         </div>
    //       </CCollapse>
    //     </CCardBody>
    //   </CCard>

    //   {/* BOQ */}
    //   <CCard className="mb-0 border-0 bg-transparent">
    //     <CCardBody className="p-0">
    //       <CButton
    //         color="transparent"
    //         className="w-100 d-flex justify-content-between align-items-center text-start"
    //         onClick={() => toggleMenu("boq")}
    //       >
    //         <span>BOQ</span>
    //         <span>{openMenu === "boq" ? "▲" : "▼"}</span>
    //       </CButton>

    //       <CCollapse visible={openMenu === "boq"}>
    //         <div className="mt-2">
    //           {boqItems?.map((item, index) =>
    //             item.items ? navGroup(item, index) : navItem(item, index)
    //           )}
    //         </div>
    //       </CCollapse>
    //     </CCardBody>
    //   </CCard>
    // </CSidebarNav>
  )
}

AppSidebarNav.propTypes = {
  items: PropTypes.arrayOf(PropTypes.any).isRequired,
}
