import React from 'react'
// import DynamicMaterialList from './views/dynamicMaterialList/DynamicMaterialList'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const DynamicAddMaterial = React.lazy(() => import('./views/dynamicAddMaterial/DynamicAddMaterial'))
const ItemList = React.lazy(() => import('./views/dynamicMaterialList/ItemList'))
const ViewItem = React.lazy(() => import('./views/pages/ViewItem'))
const EditItem = React.lazy(() => import('./views/dynamicMaterialList/EditItem'))
const UploadImages = React.lazy(() => import('./views/dashboard/imsgesUpload'))

const CreateField = React.lazy(() => import('./views/dynamicFieldControl/CreateField'))
const ListFields = React.lazy(() => import('./views/dynamicFieldControl/FieldList'))

const BOMManage = React.lazy(() => import('./views/pages/BOMManage'))
const StockManager = React.lazy(() => import('./views/pages/StockManager'))
const StockSummary = React.lazy(() => import('./views/pages/StockSummary'))
const InventoryBatches = React.lazy(() => import('./views/pages/InventoryBatches'))

// Vendor Management
const VendorManager = React.lazy(() => import('./views/vendorManagement/VendorManager'))
const ViewVendor = React.lazy(() => import('./views/vendorManagement/ViewVendor'))

// Customer Management
const CustomerManager = React.lazy(() => import('./views/customerManagement/CustomerManager'))
const ViewCustomer = React.lazy(() => import('./views/customerManagement/ViewCustomer'))


// Enquiry Management
const EnquiryManager = React.lazy(() => import('./views/enquiryManagement/EnquiryManager'))
const ViewEnquiry = React.lazy(() => import('./views/enquiryManagement/ViewEnquiry'))
const EnquiryForm = React.lazy(() => import('./views/enquiryManagement/EnquiryForm'))

// Organization User Routes
const RegisterOrgUser = React.lazy(() => import('./views/orgUserManagement/RegisterOrgUser'))
const ManageOrgUsers = React.lazy(() => import('./views/orgUserManagement/ManageOrgUsers'))
const EditOrgUser = React.lazy(() => import('./views/orgUserManagement/EditOrgUser'))


// BoQ Dashboard
const BoqDashboard = React.lazy(() => import('./views/pages/boq/BoqDashboard'))

// const UploadSingle = React.lazy(() => import('./views/pages/meterial/UploadSingle'))
// const SinglePartPage = React.lazy(() => import('./views/singlePartPage/singlePartPage'))
// const DynamicFieldControl = React.lazy(() => import('./views/dynamicFieldControl/DynamicFieldControl'))
// const DynamicFieldControl = React.lazy(() => import('./views/dynamicFieldControl/NewDynamicFieldControl'))
// const DynamicAddMaterial = React.lazy(() => import('./views/dynamicAddMaterial/DynamicAddMaterial'))
// const DynamicMaterialList = React.lazy(() => import('./views/dynamicMaterialList/DynamicMaterialList'))



// const BOMBuilder = React.lazy(() => import('./views/pages/BOMBuilder'))
// const BOMTree = React.lazy(() => import('./views/pages/BOMTree'))

// Organization Routes
// const RegisterOrganization = React.lazy(() => import('./views/orgnizationManagement/RegisterOrganization'))
// const ManageOrganization = React.lazy(() => import('./views/orgnizationManagement/ManageOrganization'))
// const EditOrganization = React.lazy(() => import('./views/orgnizationManagement/EditOrganization/'))


// const Colors = React.lazy(() => import('./views/theme/colors/Colors'))
// const Typography = React.lazy(() => import('./views/theme/typography/Typography'))

// Base
// const Accordion = React.lazy(() => import('./views/base/accordion/Accordion'))
// const Breadcrumbs = React.lazy(() => import('./views/base/breadcrumbs/Breadcrumbs'))
// const Cards = React.lazy(() => import('./views/base/cards/Cards'))
// const Carousels = React.lazy(() => import('./views/base/carousels/Carousels'))
// const Collapses = React.lazy(() => import('./views/base/collapses/Collapses'))
// const ListGroups = React.lazy(() => import('./views/base/list-groups/ListGroups'))
// const Navs = React.lazy(() => import('./views/base/navs/Navs'))
// const Paginations = React.lazy(() => import('./views/base/paginations/Paginations'))
// const Placeholders = React.lazy(() => import('./views/base/placeholders/Placeholders'))
// const Popovers = React.lazy(() => import('./views/base/popovers/Popovers'))
// const Progress = React.lazy(() => import('./views/base/progress/Progress'))
// const Spinners = React.lazy(() => import('./views/base/spinners/Spinners'))
// const Tabs = React.lazy(() => import('./views/base/tabs/Tabs'))
// const Tables = React.lazy(() => import('./views/base/tables/Tables'))
// const Tooltips = React.lazy(() => import('./views/base/tooltips/Tooltips'))

// Buttons
// const Buttons = React.lazy(() => import('./views/buttons/buttons/Buttons'))
// const ButtonGroups = React.lazy(() => import('./views/buttons/button-groups/ButtonGroups'))
// const Dropdowns = React.lazy(() => import('./views/buttons/dropdowns/Dropdowns'))

//Forms
// const ChecksRadios = React.lazy(() => import('./views/forms/checks-radios/ChecksRadios'))
// const FloatingLabels = React.lazy(() => import('./views/forms/floating-labels/FloatingLabels'))
// const FormControl = React.lazy(() => import('./views/forms/form-control/FormControl'))
// const InputGroup = React.lazy(() => import('./views/forms/input-group/InputGroup'))
// const Layout = React.lazy(() => import('./views/forms/layout/Layout'))
// const Range = React.lazy(() => import('./views/forms/range/Range'))
// const Select = React.lazy(() => import('./views/forms/select/Select'))
// const Validation = React.lazy(() => import('./views/forms/validation/Validation'))

// const Charts = React.lazy(() => import('./views/charts/Charts'))

// Icons
// const CoreUIIcons = React.lazy(() => import('./views/icons/coreui-icons/CoreUIIcons'))
// const Flags = React.lazy(() => import('./views/icons/flags/Flags'))
// const Brands = React.lazy(() => import('./views/icons/brands/Brands'))

// Notifications
// const Alerts = React.lazy(() => import('./views/notifications/alerts/Alerts'))
// const Badges = React.lazy(() => import('./views/notifications/badges/Badges'))
// const Modals = React.lazy(() => import('./views/notifications/modals/Modals'))
// const Toasts = React.lazy(() => import('./views/notifications/toasts/Toasts'))

const Widgets = React.lazy(() => import('./views/widgets/Widgets'))

const routes = [
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },

  // For Materials
  { path: '/add-material', name: 'Add Material', element: DynamicAddMaterial },
  { path: '/item-list', name: 'Material List', element: ItemList },
  { path: '/item-view/:id', name: 'Item View', element: ViewItem },
  { path: '/item-edit/:id', name: 'Edit Item', element: EditItem },
  { path: '/images-upload', name: 'Image upload', element: UploadImages},

  // For Field Control
  { path: '/create-field', name: 'Create Field', element: CreateField },
  { path: '/manage-field', name: 'Manage Field', element: ListFields },
  
  // For BOM & Stock
  { path: '/bom-manage', name: 'BOM Manage', element: BOMManage },
  { path: '/stock-manager', name: 'Stock Manager', element: StockManager },
  { path: '/stock-summary', name: 'Stock Summary', element: StockSummary },
  { path: '/inventory-batches', name: 'Inventory Batches', element: InventoryBatches },

  // For Vendor Management
  { path: '/vendor-manage', name: 'Vendor Management', element: VendorManager },
  { path: '/vendor-view/:id', name: 'Vendor Management', element: ViewVendor},

  // For Customer Management
  { path: '/customer-manage', name: 'Customer Management', element: CustomerManager },
  { path: '/customer-view/:id', name: 'Customer Management', element: ViewCustomer },

    // For Customer Management
  { path: '/enquiry-manage', name: 'Customer Management', element: EnquiryManager },
  { path: '/enquiry-view/:id', name: 'Customer Management', element: ViewEnquiry },
  { path: '/enquiry-new', name: 'Customer Management', element: EnquiryForm },
  
  // For Users
  { path: '/org-user-manage', name: 'Manage Orgnization Users', element: ManageOrgUsers},
  { path: '/org-user-register', name: 'Register Orgnization User', element: RegisterOrgUser},
  { path: '/org-user-update/:userId', name: 'Edit Orgnization User', element: EditOrgUser},
  

  // BoQ Dashboard
  { path: '/boq-dashboard', name: 'BoQ Dashboard', element: BoqDashboard },
  
  // { path: '/', exact: true, name: 'Home' },
  // { path: '/bom-builder', name: 'BOM Builder', element: BOMBuilder },
  // { path: '/bom-tree', name: 'BOM Tree', element: BOMTree },
  // { path: '/dashboard', name: 'Dashboard', element: DynamicMaterialList },
  // { path: '/add-single-material', name: 'Add Material', element: UploadSingle },
  // { path: '/add-single-material', name: 'Add Material', element: DynamicAddMaterial },
  // { path: '/part/:partId', name: 'Part Details', element: SinglePartPage },
  // { path: '/dynamic-field-control', name: 'Dynamic Field Control', element: DynamicFieldControl },
  // { path: '/edit-field', name: 'Dynamic Field Control', element: EditField },

  // For Organizations
  // { path: '/orgnization-manage', name: 'Manage Orgnization', element: ManageOrganization},
  // { path: '/orgnization-register', name: 'Register Orgnization', element: RegisterOrganization},
  // { path: '/orgnization-update/:organizationId', name: 'Edit Orgnization', element: EditOrganization},
  // For Organization Users
  // { path: '/dynamic-add-material', name: 'Dynamic Field Control', element: DynamicAddMaterial },
  // { path: '/dynamic-material-list', name: 'Dynamic Field Control', element: DynamicMaterialList },
  // { path: '/theme', name: 'Theme', element: Colors, exact: true },
  // { path: '/theme/colors', name: 'Colors', element: Colors },
  // { path: '/theme/typography', name: 'Typography', element: Typography },
  // { path: '/base', name: 'Base', element: Cards, exact: true },
  // { path: '/base/accordion', name: 'Accordion', element: Accordion },
  // { path: '/base/breadcrumbs', name: 'Breadcrumbs', element: Breadcrumbs },
  // { path: '/base/cards', name: 'Cards', element: Cards },
  // { path: '/base/carousels', name: 'Carousel', element: Carousels },
  // { path: '/base/collapses', name: 'Collapse', element: Collapses },
  // { path: '/base/list-groups', name: 'List Groups', element: ListGroups },
  // { path: '/base/navs', name: 'Navs', element: Navs },
  // { path: '/base/paginations', name: 'Paginations', element: Paginations },
  // { path: '/base/placeholders', name: 'Placeholders', element: Placeholders },
  // { path: '/base/popovers', name: 'Popovers', element: Popovers },
  // { path: '/base/progress', name: 'Progress', element: Progress },
  // { path: '/base/spinners', name: 'Spinners', element: Spinners },
  // { path: '/base/tabs', name: 'Tabs', element: Tabs },
  // { path: '/base/tables', name: 'Tables', element: Tables },
  // { path: '/base/tooltips', name: 'Tooltips', element: Tooltips },
  // { path: '/buttons', name: 'Buttons', element: Buttons, exact: true },
  // { path: '/buttons/buttons', name: 'Buttons', element: Buttons },
  // { path: '/buttons/dropdowns', name: 'Dropdowns', element: Dropdowns },
  // { path: '/buttons/button-groups', name: 'Button Groups', element: ButtonGroups },
  // { path: '/charts', name: 'Charts', element: Charts },
  // { path: '/forms', name: 'Forms', element: FormControl, exact: true },
  // { path: '/forms/form-control', name: 'Form Control', element: FormControl },
  // { path: '/forms/select', name: 'Select', element: Select },
  // { path: '/forms/checks-radios', name: 'Checks & Radios', element: ChecksRadios },
  // { path: '/forms/range', name: 'Range', element: Range },
  // { path: '/forms/input-group', name: 'Input Group', element: InputGroup },
  // { path: '/forms/floating-labels', name: 'Floating Labels', element: FloatingLabels },
  // { path: '/forms/layout', name: 'Layout', element: Layout },
  // { path: '/forms/validation', name: 'Validation', element: Validation },
  // { path: '/icons', exact: true, name: 'Icons', element: CoreUIIcons },
  // { path: '/icons/coreui-icons', name: 'CoreUI Icons', element: CoreUIIcons },
  // { path: '/icons/flags', name: 'Flags', element: Flags },
  // { path: '/icons/brands', name: 'Brands', element: Brands },
  // { path: '/notifications', name: 'Notifications', element: Alerts, exact: true },
  // { path: '/notifications/alerts', name: 'Alerts', element: Alerts },
  // { path: '/notifications/badges', name: 'Badges', element: Badges },
  // { path: '/notifications/modals', name: 'Modals', element: Modals },
  // { path: '/notifications/toasts', name: 'Toasts', element: Toasts },
  // { path: '/widgets', name: 'Widgets', element: Widgets },
]

export default routes
