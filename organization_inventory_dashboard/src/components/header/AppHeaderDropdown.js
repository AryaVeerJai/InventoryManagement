import React from 'react'
import {
  CAvatar,
  CBadge,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CButton,
} from '@coreui/react'
import {
  cilBell,
  cilCreditCard,
  cilCommentSquare,
  cilEnvelopeOpen,
  cilFile,
  cilLockLocked,
  cilSettings,
  cilTask,
  cilUser,
  cilPen,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import LogoutButton from '../../views/buttons/logout/LogoutButton';

import avatar8 from './../../assets/images/avatars/8.jpg'
import user from './../../assets/images/avatars/user.png'
import { useNavigate } from 'react-router-dom';

const AppHeaderDropdown = () => {
  const navigate = useNavigate();
  
  const logout = async () => {
    // Async operation example, like waiting for an API call
    try {
      // Optional: Simulate an async task (e.g., API call)
      await new Promise(resolve => setTimeout(resolve, 100)); // Simulating delay

      // Remove token and user data from localStorage
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      // console.log("Logged Out!");

      // Redirect user to login page
      navigate('/login');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

 const handleManageUser = () => {
    navigate('/org-user-manage'); // Update this path as needed
  };
 const handleAddUser = () => {
    navigate('/org-user-register'); // Update this path as needed
  };

  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
        {/* <CAvatar src={avatar8} size="md" /> */}
        
        <div>
          <CAvatar src={user} size="sm"/>
        </div>
      </CDropdownToggle>
      <CDropdownMenu className="pt-0" placement="bottom-end">
        {/* <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">Account</CDropdownHeader>
        <CDropdownItem href="#">
          <CIcon icon={cilBell} className="me-2" />
          Updates
          <CBadge color="info" className="ms-2">
            42
          </CBadge>
        </CDropdownItem>
        <CDropdownItem href="#">
          <CIcon icon={cilEnvelopeOpen} className="me-2" />
          Messages
          <CBadge color="success" className="ms-2">
            42
          </CBadge>
        </CDropdownItem>
        <CDropdownItem href="#">
          <CIcon icon={cilTask} className="me-2" />
          Tasks
          <CBadge color="danger" className="ms-2">
            42
          </CBadge>
        </CDropdownItem>
        <CDropdownItem href="#">
          <CIcon icon={cilCommentSquare} className="me-2" />
          Comments
          <CBadge color="warning" className="ms-2">
            42
          </CBadge>
        </CDropdownItem> */}
        <CDropdownHeader className="bg-body-secondary fw-semibold my-2">Settings</CDropdownHeader>
        {/* <CDropdownItem href="#">
          <CIcon icon={cilUser} className="me-2" />
          Profile
        </CDropdownItem>
        <CDropdownItem href="#">
          <CIcon icon={cilSettings} className="me-2" />
          Settings
        </CDropdownItem>
        <CDropdownItem href="#">
          <CIcon icon={cilCreditCard} className="me-2" />
          Payments
          <CBadge color="secondary" className="ms-2">
            42
          </CBadge>
        </CDropdownItem>
        <CDropdownItem href="#">
          <CIcon icon={cilFile} className="me-2" />
          Projects
          <CBadge color="primary" className="ms-2">
            42
          </CBadge>
        </CDropdownItem>
        <CDropdownDivider /> */}
        <CDropdownItem onClick={handleAddUser} href="#">
          <CIcon icon={cilPen} className="me-2" />
          {/* Lock Account */}
          Add User
        </CDropdownItem>
        <CDropdownItem onClick={handleManageUser} href="#">
          <CIcon icon={cilUser} className="me-2" />
          {/* Lock Account */}
          Manage User
        </CDropdownItem>
        <CDropdownItem onClick={logout} href="#">
          <CIcon icon={cilLockLocked} className="me-2" />
          {/* Lock Account */}
          Log Out
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
