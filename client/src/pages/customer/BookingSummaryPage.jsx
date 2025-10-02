import { useLocation, useNavigate } from 'react-router-dom'
import { Layout, Card, Button, List, Tag, Result } from 'antd'
import { CheckCircleOutlined, HomeOutlined } from '@ant-design/icons'

const { Content } = Layout

const BookingSummaryPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const booking = location.state?.booking

  if (!booking) {
    return (
      <Result
        status="404"
        title="No Booking Found"
        subTitle="Sorry, we couldn't find your booking information."
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            Back Home
          </Button>
        }
      />
    )
  }

  return (
    <Layout className="min-h-screen">
      <Content className="p-6 max-w-3xl mx-auto">
        <Card>
          <Result
            icon={<CheckCircleOutlined />}
            status="success"
            title="Booking Confirmed!"
            subTitle={`Your booking has been successfully created. Reference: ${booking._id}`}
            extra={[
              <Button 
                type="primary" 
                key="home" 
                icon={<HomeOutlined />}
                onClick={() => navigate('/')}
              >
                Back to Home
              </Button>
            ]}
          />

          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Customer Information" size="small">
                <p><strong>Name:</strong> {booking.customer.name}</p>
                <p><strong>Email:</strong> {booking.customer.email}</p>
                <p><strong>Phone:</strong> {booking.customer.phone}</p>
              </Card>

              <Card title="Booking Details" size="small">
                <p><strong>Date:</strong> {new Date(booking.dateTime).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {new Date(booking.dateTime).toLocaleTimeString()}</p>
                <p><strong>Status:</strong> <Tag color="green">Confirmed</Tag></p>
              </Card>
            </div>

            <Card title="Services Booked" size="small">
              <List
                dataSource={booking.services}
                renderItem={item => (
                  <List.Item>
                    <div className="flex justify-between items-center w-full">
                      <div>
                        <p className="font-medium ">{item.serviceId.name}</p>
                        <p className="text-gray-500">{item.serviceId.description}</p>
                      </div>
                      <div className="text-right w-[50%]">
                        <p className="font-bold">${item.serviceId.price} × {item.quantity}</p>
                        <p className="text-gray-500">{item.serviceId.duration} min each</p>
                      </div>
                    </div>
                  </List.Item>
                )}
              />
              <div className="mt-4 p-3 bg-gray-50 rounded">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">Total Amount:</span>
                  <span className="text-xl font-bold text-green-600">
                    ${booking.totalPrice}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </Card>
      </Content>
    </Layout>
  )
}

export default BookingSummaryPage