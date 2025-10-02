import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Button, Dropdown, Avatar } from "antd";
import {
  LogoutOutlined,
  ToolOutlined,
  CalendarOutlined,
  UserOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import { useAuth } from "../../context/AuthContext";

const { Header, Content } = Layout;

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: "/admin/services",
      icon: <ToolOutlined />,
      label: "Services",
    },
    {
      key: "/admin/bookings",
      icon: <CalendarOutlined />,
      label: "Bookings",
    },
  ];

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const userMenuItems = [
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: handleLogout,
    },
  ];

  return (
    <Layout className="min-h-screen bg-amber-100">
      <Header className="bg-white/80 backdrop-blur-md shadow-sm border-0 flex justify-between items-center sticky top-0 z-50 px-4">
        {/* Logo & Menu */}
        <div className="flex items-center gap-4">
          {/* Logo */}
          <h1 className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
            QuickBook
          </h1>

          {/* <div className="hidden md:block">
            <Menu
              mode="horizontal"
              selectedKeys={[location.pathname]}
              items={menuItems}
              onClick={handleMenuClick}
              className="hidden md:flex w-fit justify-evenly rounded-full h-12 items-center gap-1"
            />
          </div> */}
          
            <Dropdown
              menu={{ items: menuItems, onClick: handleMenuClick }}
              trigger={["click"]}
            >
              <Button
                type="text"
                className="bg-transparent hover:bg-white/10 text-white rounded-md px-2 py-1 flex items-center gap-2"
              >
                
                <span className="text-white"><h2 className="text-xl">Menu</h2></span>
              </Button>
            </Dropdown>
          </div>
        

        
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
          <Button
            type="text"
            className="flex items-center gap-2 bg-white/50 hover:bg-white/70 rounded-full px-3 py-1 border-0 shadow-sm"
          >
            <Avatar icon={<UserOutlined />} size="small" />
            <span className="text-white hidden sm:inline">
              {"Admin" ||  user?.username}
            </span>
          </Button>
        </Dropdown>
      </Header>

      <Layout>
        <Content className="p-6 bg-gray-50">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
