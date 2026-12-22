import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  CSidebar,
  CSidebarBrand,
  CSidebarFooter,
  CSidebarHeader,
  CCloseButton,
  CSidebarToggler
} from '@coreui/react'

import { AppSidebarNav } from './AppSidebarNav'
import Logo from '../assets/images/wattn_logo_nobackground.png'
import navigation from '../_nav'
import boqNavigation from '../_boq_nav'

const AppSidebar = () => {
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)
  const dispatch = useDispatch()

  const role = localStorage.getItem("role")

  const filteredNav = navigation.filter((item) => {
    // console.log("Checking access for item:", item.name, "with accessRole:", item.accessRole)
    if (!item.accessRole) return true
    if (typeof item.accessRole === "string") {
      return item.accessRole === role
    }
    if (Array.isArray(item.accessRole)) {
      return item.accessRole.includes(role)
    }
    return false
  })

  const filteredBoqNav = boqNavigation.filter((item) => {
    if (!item.accessRole) return true
    if (typeof item.accessRole === "string") {
      return item.accessRole === role
    }
    if (Array.isArray(item.accessRole)) {
      return item.accessRole.includes(role)
    }
    return false
  })

  return (
    <CSidebar
      className="border-end"
      colorScheme="dark"
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(visible) => dispatch({ type: 'set', sidebarShow: visible })}
    >
      <CSidebarHeader className="border-bottom">
        <CSidebarBrand>
          <img width={"100%"} src={Logo} />
        </CSidebarBrand>
        <CCloseButton className="d-lg-none" dark onClick={() => dispatch({ type: 'set', sidebarShow: false })}/>
      </CSidebarHeader>

      <AppSidebarNav items={filteredNav}  />
      {/* <AppSidebarNav items={filteredNav} boqItems={filteredBoqNav} /> */}

      <CSidebarFooter className="border-top d-none d-lg-flex">
        <CSidebarToggler onClick={() => dispatch({ type: 'set', sidebarUnfoldable: !unfoldable })}/>
      </CSidebarFooter>
    </CSidebar>
  )
}

export default React.memo(AppSidebar)
