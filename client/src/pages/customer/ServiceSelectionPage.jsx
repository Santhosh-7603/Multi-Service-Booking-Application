import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layout,
  Card,
  Input,
  Button,
  Drawer,
  List,
  Badge,
  Avatar,
  App,
  Spin,
  Tag,
} from "antd";
import {
  ShoppingCartOutlined,
  PlusOutlined,
  MinusOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useCart } from "../../context/CartContext";
import { servicesAPI } from "../../services/api";

const { Header, Content } = Layout;
const { Search } = Input;
const { Meta } = Card;

const ServiceSelectionPage = () => {
  const { notification } = App.useApp();
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [cartVisible, setCartVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const { items, addToCart, removeFromCart, updateQuantity, getTotalPrice } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    loadServices();
  }, []);
  useEffect(() => {
    filterServices();
  }, [searchTerm, services]);

  const loadServices = async () => {
    try {
      const response = await servicesAPI.getAll();
      setServices(response.data);
    } catch (error) {
      notification.error({
        message: "Error",
        description: "Failed to load services",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterServices = () => {
    if (!searchTerm) return setFilteredServices(services);
    const filtered = services.filter(
      (service) =>
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredServices(filtered);
  };

  const handleAddToCart = (service) => {
    addToCart(service);
    notification.success({
      message: "Added to cart",
      description: `${service.name} added to cart`,
    });
  };

  const handleProceedToSlots = () => {
    if (items.length === 0) {
      notification.warning({
        message: "Cart Empty",
        description: "Please add at least one service to proceed",
      });
      return;
    }
    setCartVisible(false);
    navigate("/slots");
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-96">
        <Spin size="large" className="text-green-500" />
      </div>
    );

  return (
    <Layout className="min-h-screen bg-gray-50">
      <Header className="bg-white shadow-sm flex justify-between items-center px-6 fixed top-0 left-0 right-0 z-50 border-0">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
            QuickBook
          </h1>
        </div>
        <Badge
          count={items.length}
          showZero={false}
          className="[&_.ant-badge-count]:bg-gradient-to-r [&_.ant-badge-count]:from-green-500 [&_.ant-badge-count]:to-emerald-600"
        >
          <Button
            type="primary"
            icon={<ShoppingCartOutlined />}
            onClick={() => setCartVisible(true)}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0 shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-300 h-10 px-6 font-semibold flex items-center gap-2"
          >
            Cart
          </Button>
        </Badge>
      </Header>

      <Content className="p-6 max-w-7xl mt-20 mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Find Your Perfect Service
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover and book professional services tailored to your needs.
            Quality guaranteed with seamless booking experience.
          </p>
        </div>

        <div className="mb-12 flex justify-center">
          <div className="w-full max-w-2xl">
            <Search
              placeholder="Search services by name or description..."
              allowClear
              size="large"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="[&_.ant-input]:rounded-full [&_.ant-input]:px-6 [&_.ant-input]:py-3 [&_.ant-input]:border-gray-300 [&_.ant-input]:hover:border-green-400 [&_.ant-input-group-addon]:rounded-full [&_.ant-input-search-button]:rounded-full [&_.ant-input-search-button]:bg-gradient-to-r [&_.ant-input-search-button]:from-green-500 [&_.ant-input-search-button]:to-emerald-600 [&_.ant-input-search-button]:border-0 [&_.ant-input-search-button]:shadow-lg [&_.ant-input-search-button]:shadow-green-500/25"
            />
          </div>
        </div>

        {filteredServices.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="text-4xl">🔍</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No services found
            </h3>
            <p className="text-gray-500 max-w-sm mx-auto">
              Try adjusting your search terms or browse all services
            </p>
            {searchTerm && (
              <Button
                type="link"
                onClick={() => setSearchTerm("")}
                className="text-green-500 hover:text-green-600 font-medium mt-4"
              >
                Clear search
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredServices.map((service) => (
              <Card
                key={service._id}
                hoverable
                className="service-card bg-white rounded-2xl overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 [&_.ant-card-actions]:border-t [&_.ant-card-actions]:border-gray-100 [&_.ant-card-actions]:bg-gray-50"
                cover={
                  <div className="relative h-48 overflow-hidden">
                    <img
                      alt={service.name}
                      src={service.image}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      onError={(e) => {
                        e.target.src =
                          "https://via.placeholder.com/300x200?text=No+Image";
                      }}
                    />
                    {/* <div className="absolute top-4 right-4"><Tag className="bg-white/90 backdrop-blur-sm border-0 font-medium shadow-lg"><ClockCircleOutlined className="mr-1" />{service.duration}min</Tag></div> */}
                  </div>
                }
                actions={[
                  <Button
                    type="primary"
                    onClick={() => handleAddToCart(service)}
                    icon={<PlusOutlined />}
                    className="w-fit bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-4 shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-300"
                  >
                    Add to Cart
                  </Button>
                ]}
              >
                <Meta
                  title={
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                      {service.name}
                    </h3>
                  }
                  description={
                    <div className="space-y-3">
                      <p className="text-gray-600 line-clamp-2 text-sm leading-relaxed">
                        {service.description}
                      </p>
                      <div className="flex justify-between items-center pt-2">
                        <span className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
                          ${service.price}
                        </span>
                        <div className="flex items-center gap-1 text-gray-500 text-sm">
                          <ClockCircleOutlined />
                          <span>{service.duration} min</span>
                        </div>
                      </div>
                    </div>
                  }
                />
              </Card>
            ))}
          </div>
        )}

        <Drawer
          title={
            <div className="flex items-center gap-3">
              <ShoppingCartOutlined className="text-green-500 text-xl" />
              <span className="text-xl font-bold text-gray-900">Your Cart</span>
              {items.length > 0 && (
                <Badge
                  count={items.length}
                  className="[&_.ant-badge-count]:bg-green-500"
                />
              )}
            </div>
          }
          placement="right"
          onClose={() => setCartVisible(false)}
          open={cartVisible}
          width={400}
          className="[&_.ant-drawer-header]:border-b [&_.ant-drawer-header]:border-gray-200 [&_.ant-drawer-body]:p-0"
          styles={{ body: { padding: 0 } }}
        >
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12 px-6 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <ShoppingCartOutlined className="text-3xl text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Your cart is empty
              </h3>
              <p className="text-gray-500 mb-6">
                Add some services to get started
              </p>
              <Button
                type="primary"
                onClick={() => setCartVisible(false)}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0"
              >
                Browse Services
              </Button>
            </div>
          ) : (
            <div className="flex flex-col h-full px-4">
              <div className="flex-1 overflow-auto">
                <List
                  dataSource={items}
                  renderItem={(item) => (
                    <List.Item className="px-6 py-4 border-0 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex justify-between gap-4 items-center w-full">
                        <div className="flex items-center gap-3 flex-1  min-w-0">
                          <Avatar
                            src={item.image}
                            size={50}
                            className="rounded-xl flex-shrink-0 border border-gray-200"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-gray-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-green-500 font-medium">
                              ${item.price} × {item.quantity}
                            </p>
                            <p className="text-gray-500 text-sm">
                              ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            size="small"
                            icon={<MinusOutlined />}
                            onClick={() =>
                              updateQuantity(item._id, item.quantity - 1)
                            }
                            className="border-gray-300 text-gray-600 hover:border-green-500 hover:text-green-500 w-8 h-8 flex items-center justify-center"
                          />
                          <span className="w-8 text-center font-medium text-gray-900">
                            {item.quantity}
                          </span>
                          <Button
                            size="small"
                            icon={<PlusOutlined />}
                            onClick={() =>
                              updateQuantity(item._id, item.quantity + 1)
                            }
                            className="border-gray-300 text-gray-600 hover:border-green-500 hover:text-green-500 w-8 h-8 flex items-center justify-center"
                          />
                          <Button
                            type="text"
                            danger
                            size="small"
                            onClick={() => removeFromCart(item._id)}
                            className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-50"
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                    </List.Item>
                  )}
                  className="[&_.ant-list-item]:border-0"
                />
              </div>
              <div className="p-6 border-t border-gray-200 bg-white sticky bottom-0">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold text-gray-900">
                    Total:
                  </span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
                    ${getTotalPrice().toFixed(2)}
                  </span>
                </div>
                <Button
                  type="primary"
                  size="large"
                  block
                  onClick={handleProceedToSlots}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-0 h-12 text-lg font-semibold shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-300"
                >
                  Proceed to Time Slots
                </Button>
              </div>
            </div>
          )}
        </Drawer>
      </Content>
    </Layout>
  );
};

export default ServiceSelectionPage;
