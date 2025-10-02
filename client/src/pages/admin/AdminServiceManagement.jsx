import CloudinaryUpload from '../../components/cloudinary/CloudinaryUpload'
import { useState, useEffect } from 'react'
import { 
  Card, 
  Button, 
  Table, 
  Modal, 
  Form, 
  Input, 
  InputNumber, 
  TimePicker,
  Select,
  Tag,
  Image,
  App,
  Popconfirm,
  Space,
  Row,
  Col
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined 
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { servicesAPI } from '../../services/api'

const { Option } = Select
const { TextArea } = Input

const AdminServiceManagement = () => {
  
  const { notification } = App.useApp() 
  
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [imageUrl, setImageUrl] = useState('')
  const [form] = Form.useForm()

  const daysOfWeek = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
  ]

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    setLoading(true)
    try {
      const response = await servicesAPI.getAll()
      setServices(response.data)
    } catch (error) {
      notification.error({
        message: 'Error',
        description: 'Failed to load services'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (values) => {
    try {
      const serviceData = {
        ...values,
        image: imageUrl,
        availability: {
          days: values.days,
          start: values.timeRange[0].format('HH:mm'),
          end: values.timeRange[1].format('HH:mm')
        }
      }

      if (editingService) {
        await servicesAPI.update(editingService._id, serviceData)
        notification.success({
          message: 'Success',
          description: 'Service updated successfully'
        })
      } else {
        await servicesAPI.create(serviceData)
        notification.success({
          message: 'Success',
          description: 'Service created successfully'
        })
      }

      setModalVisible(false)
      setEditingService(null)
      form.resetFields()
      loadServices()
    } catch (error) {
      notification.error({
        message: 'Error',
        description: 'Failed to save service'
      })
    }
  }

  const handleEdit = (service) => {
    setEditingService(service)

    const startTime = service?.availability?.start
      ? dayjs(service.availability.start, 'HH:mm')
      : dayjs('09:00', 'HH:mm')
    const endTime = service?.availability?.end
      ? dayjs(service.availability.end, 'HH:mm')
      : dayjs('17:00', 'HH:mm')

    form.setFieldsValue({
      ...service,
      timeRange: [startTime, endTime],
      days: service.availability?.days || []
    })

    setImageUrl(service.image || '')
    setModalVisible(true)
  }

  const handleDelete = async (serviceId) => {
    try {
      await servicesAPI.delete(serviceId)
      notification.success({
        message: 'Success',
        description: 'Service deleted successfully'
      })
      loadServices()
    } catch (error) {
      notification.error({
        message: 'Error',
        description: 'Failed to delete service'
      })
    }
  }

  const columns = [
    {
      title: 'Image',
      dataIndex: 'image',
      key: 'image',
      render: (image) => (
        <Image
          width={50}
          src={image}
          fallback="https://via.placeholder.com/50?text=No+Image"
        />
      ),
      responsive: ['md']
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `$${price}`,
      responsive: ['sm']
    },
    {
      title: 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration) => `${duration} min`,
      responsive: ['sm']
    },
    {
      title: 'Availability',
      dataIndex: 'availability',
      key: 'availability',
      render: (availability) => (
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1">
            {availability.days.map(dayNum => (
              <Tag key={dayNum} color="blue" size="small">
                {daysOfWeek[dayNum].substring(0, 3)}
              </Tag>
            ))}
          </div>
          <div className="text-xs text-gray-500">
            {availability.start} - {availability.end}
          </div>
        </div>
      ),
      responsive: ['md']
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            className="p-0"
          >
            <span className="hidden sm:inline">Edit</span>
          </Button>
          <Popconfirm
            title="Delete Service"
            description="Are you sure you want to delete this service?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              className="p-0"
            >
              <span className="hidden sm:inline">Delete</span>
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div className="space-y-6 p-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Service Management</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingService(null)
            form.resetFields()
            setImageUrl('')
            setModalVisible(true)
          }}
        >
          Add Service
        </Button>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={services}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 5 }}
          scroll={{ x: 800 }}
        />
      </Card>

      <Modal
        title={editingService ? 'Edit Service' : 'Add New Service'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          setEditingService(null)
          form.resetFields()
          setImageUrl('')
        }}
        footer={null}
        width="90%"
        style={{ maxWidth: 600 }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="Service Name"
            name="name"
            rules={[{ required: true, message: 'Please enter service name' }]}
          >
            <Input placeholder="Enter service name" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <TextArea
              rows={4}
              placeholder="Enter service description"
            />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Price ($)"
                name="price"
                rules={[{ required: true, message: 'Please enter price' }]}
              >
                <InputNumber
                  min={0}
                  step={0.01}
                  placeholder="0.00"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Duration (minutes)"
                name="duration"
                rules={[{ required: true, message: 'Please enter duration' }]}
              >
                <InputNumber
                  min={1}
                  placeholder="60"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Upload Image"
            rules={[{ required: true, message: 'Please upload an image' }]}
          >
            <CloudinaryUpload onUpload={(url) => setImageUrl(url)} />
          </Form.Item>

          <Form.Item
            label="Available Days"
            name="days"
            rules={[{ required: true, message: 'Please select available days' }]}
          >
            <Select mode="multiple" placeholder="Select available days">
              {daysOfWeek.map((day, index) => (
                <Option key={index} value={index}>
                  {day}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Working Hours"
            name="timeRange"
            rules={[{ required: true, message: 'Please select working hours' }]}
          >
            <TimePicker.RangePicker
              format="HH:mm"
              minuteStep={15}
              style={{ width: '100%' }}
            />
          </Form.Item>

          <div className="flex justify-end space-x-3">
            <Button onClick={() => setModalVisible(false)}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit">
              {editingService ? 'Update' : 'Create'} Service
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}

export default AdminServiceManagement

