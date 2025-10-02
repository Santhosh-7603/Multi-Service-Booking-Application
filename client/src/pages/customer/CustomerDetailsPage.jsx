import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, Card, Form, Input, Button, App } from 'antd'
import { ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons'
import { useCart } from '../../context/CartContext'
import { bookingsAPI } from '../../services/api'

const { Content } = Layout

const CustomerDetailsPage = () => {

  const { notification } = App.useApp() 


  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const { items, selectedSlot, clearCart, getTotalPrice } = useCart()
  const navigate = useNavigate()

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      const bookingData = {
        customer: {
          name: values.name,
          email: values.email,
          phone: values.phone,
        },
        dateTime: selectedSlot?.datetime,
        services: items.map(item => ({
          serviceId: item._id,
          quantity: item.quantity,
        }))
      }

      const response = await bookingsAPI.create(bookingData)

      notification.success({
        message: 'Booking Confirmed!',
        description: 'Your booking has been successfully created',
      })

      clearCart()
      navigate('/booking-summary', { state: { booking: response.data } })
    } catch (error) {
      notification.error({
        message: 'Booking Failed',
        description:
          error.response?.data?.message ||
          'There was an error creating your booking. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout className="min-h-screen">
      <Content className="p-6 max-w-2xl mx-auto">
        <Card>
          <div className="flex items-center mb-6">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/slots')}
              className="mr-4"
            >
              Back to Slots
            </Button>
            <h1 className="text-2xl font-bold">Customer Details</h1>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            className="max-w-md mx-auto"
          >
            <Form.Item
              label="Full Name"
              name="name"
              rules={[
                { required: true, message: 'Please enter your name' },
                { min: 2, message: 'Name must be at least 2 characters' },
              ]}
            >
              <Input size="large" placeholder="Enter your full name" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' },
              ]}
            >
              <Input size="large" placeholder="Enter your email" />
            </Form.Item>

            <Form.Item
              label="Phone Number"
              name="phone"
              rules={[
                { required: true, message: 'Please enter your phone number' },
                {
                  pattern: /^\+?[\d\s-()]+$/,
                  message: 'Please enter a valid phone number',
                },
              ]}
            >
              <Input size="large" placeholder="Enter your phone number" />
            </Form.Item>

            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h4 className="font-semibold mb-2">Booking Summary</h4>
              <p>Date: {selectedSlot?.date}</p>
              <p>Time: {selectedSlot?.time}</p>
              <p className="font-bold mt-2">Total: ${getTotalPrice()}</p>
            </div>

            <Form.Item>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                loading={loading}
                icon={<CheckOutlined />}
                block
              >
                Confirm Booking
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Content>
    </Layout>
  )
}

export default CustomerDetailsPage
