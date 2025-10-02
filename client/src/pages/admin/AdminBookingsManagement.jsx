import { useState, useEffect } from 'react'
import { 
  Card, 
  Table, 
  Input, 
  DatePicker, 
  Select, 
  Tag, 
  Button, 
  Space,
  Popconfirm,
  App,
  Row,
  Col
} from 'antd'
import { SearchOutlined, CloseCircleOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { bookingsAPI, servicesAPI } from '../../services/api'

const { RangePicker } = DatePicker
const { Option } = Select

const AdminBookingsManagement = () => {

  const { notification } = App.useApp() 

  const [bookings, setBookings] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({
    customer: '',
    service: '',
    dateRange: null
  })

  useEffect(() => {
    loadBookings()
    loadServices()
  }, [])

  const loadBookings = async (params = {}) => {
    setLoading(true)
    try {
      const response = await bookingsAPI.getAll(params)
      setBookings(response.data)
    } catch (error) {
      notification.error({
        message: 'Error',
        description: 'Failed to load bookings',
        placement : "topLeft"
      })
    } finally {
      setLoading(false)
    }
  }

  const loadServices = async () => {
    try {
      const response = await servicesAPI.getAll()
      setServices(response.data)
    } catch (error) {
      console.error('Failed to load services')
    }
  }

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)

    const params = {}
    if (newFilters.customer) {
      params.customer = newFilters.customer
    }
    if (newFilters.service) {
      params.service = newFilters.service
    }
    if (newFilters.dateRange) {
      params.startDate = newFilters.dateRange[0].toISOString()
      params.endDate = newFilters.dateRange[1].toISOString()
    }

    loadBookings(params)
  }

  const handleCancelBooking = async (bookingId) => {
    try {
      await bookingsAPI.cancel(bookingId)
      notification.success({
        message: 'Success',
        description: 'Booking cancelled successfully'
      })
      loadBookings()
    } catch (error) {
      notification.error({
        message: 'Error',
        description: 'Failed to cancel booking'
      })
    }
  }

  const clearFilters = () => {
    setFilters({
      customer: '',
      service: '',
      dateRange: null
    })
    loadBookings()
  }

  const columns = [
    {
      title: 'Booking ID',
      dataIndex: '_id',
      key: '_id',
      render: (id) => <span className="font-mono text-xs">{id.slice(-8)}</span>,
      responsive: ['md']
    },
    {
      title: 'Customer',
      dataIndex: 'customer',
      key: 'customer',
      render: (customer) => (
        <div>
          <p className="font-medium">{customer?.name || 'Unknown'}</p>
          <p className="text-gray-500 text-sm">{customer?.email || '-'}</p>
          <p className="text-gray-500 text-sm">{customer?.phone || '-'}</p>
        </div>
      )
    },
    {
      title: 'Services',
      dataIndex: 'services',
      key: 'services',
      render: (services = []) => (
        <div className="space-y-1">
          {services.map((item, index) => {
            const serviceName = item?.serviceId?.name || 'Unknown Service'
            return (
              <div key={index} className="text-sm">
                {serviceName} × {item.quantity}
              </div>
            )
          })}
        </div>
      ),
      responsive: ['md']
    },
    {
      title: 'Date & Time',
      dataIndex: 'dateTime',
      key: 'dateTime',
      render: (dateTime) => (
        <div>
          <p>{dayjs(dateTime).format('MMM DD, YYYY')}</p>
          <p className="text-gray-500">{dayjs(dateTime).format('HH:mm')}</p>
        </div>
      )
    },
    {
      title: 'Total Price',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (price) => `$${price}`,
      responsive: ['sm']
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'confirmed' ? 'green' : 'red'}>
          {status?.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        record.status === 'confirmed' && (
          <Popconfirm
            title="Cancel Booking"
            description="Are you sure you want to cancel this booking?"
            onConfirm={() => handleCancelBooking(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="link"
              danger
              icon={<CloseCircleOutlined />}
              className="p-0"
            >
              <span className="hidden sm:inline">Cancel</span>
            </Button>
          </Popconfirm>
        )
      )
    }
  ]

  return (
    <div className="space-y-6 p-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Bookings Management</h1>
      </div>

      <Card>
        <Row gutter={[16, 16]} className="mb-6">
          <Col xs={24} md={6}>
            <Input
              placeholder="Search by customer name"
              prefix={<SearchOutlined />}
              value={filters.customer}
              onChange={(e) => handleFilterChange('customer', e.target.value)}
            />
          </Col>
          
          <Col xs={24} md={6}>
            <Select
              placeholder="Filter by service"
              value={filters.service}
              onChange={(value) => handleFilterChange('service', value)}
              allowClear
              className="w-full"
            >
              {services.map(service => (
                <Option key={service._id} value={service._id}>
                  {service.name}
                </Option>
              ))}
            </Select>
          </Col>

          <Col xs={24} md={8}>
            <RangePicker
              value={filters.dateRange}
              onChange={(dates) => handleFilterChange('dateRange', dates)}
              className="w-full"
            />
          </Col>

          <Col xs={24} md={4}>
            <Button onClick={clearFilters} className="w-full">
              Clear Filters
            </Button>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={bookings}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 5 }}
          scroll={{ x: 800 }}
        />
      </Card>
    </div>
  )
}

export default AdminBookingsManagement