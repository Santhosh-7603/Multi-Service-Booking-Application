import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, Card, DatePicker, TimePicker, Button, Alert, List, Tag, Spin } from 'antd'
import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useCart } from '../../context/CartContext'
import { availabilityAPI } from '../../services/api'

const { Content } = Layout

const SlotSelectionPage = () => {
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState(null)
  const [loading, setLoading] = useState(false)
  const [availability, setAvailability] = useState(null)

  const { items, setSelectedSlot, getTotalDuration } = useCart()
  const navigate = useNavigate()

  const checkAvailability = async () => {
    if (!selectedDate || !selectedTime) return

    setLoading(true)
    try {
      const date = selectedDate.format('YYYY-MM-DD')
      const time = selectedTime.format('HH:mm')

      const response = await availabilityAPI.check({
        serviceIds: items.map(item => item._id),
        date,
        time,
      })

      setAvailability(response.data.availability)
    } catch (error) {
      console.error('Availability check failed:', error)
      setAvailability(null)
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (date) => {
    setSelectedDate(date)
    setAvailability(null)
  }

  const handleTimeChange = (time) => {
    setSelectedTime(time)
    setAvailability(null)
  }

  const handleSlotSelect = () => {
    if (!selectedDate || !selectedTime) return

    const date = selectedDate.format('YYYY-MM-DD')
    const time = selectedTime.format('HH:mm')

    const datetime = dayjs(`${date}T${time}`).toISOString()

    const slot = { date, time, datetime }
    setSelectedSlot(slot)
    navigate('/details')
  }

  const isSlotAvailable = availability?.every(s => s.available)

  return (
    <Layout className="min-h-screen">
      <Content className="p-6 max-w-4xl mx-auto">
        <Card>
          <div className="flex items-center mb-6">
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/')}
              className="mr-4"
            >
              Back to Services
            </Button>
            <h1 className="text-2xl font-bold">Select Time Slot</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Select Date</h3>
                <DatePicker
                  size="large"
                  style={{ width: '100%' }}
                  value={selectedDate}
                  onChange={handleDateChange}
                  disabledDate={(current) => current && current < dayjs().startOf('day')}
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Select Time</h3>
                <TimePicker
                  size="large"
                  style={{ width: '100%' }}
                  format="HH:mm"
                  minuteStep={15}
                  value={selectedTime}
                  onChange={handleTimeChange}
                  disabled={!selectedDate}
                />
              </div>

              {(selectedDate && selectedTime) && (
                <Button
                  type="primary"
                  size="large"
                  loading={loading}
                  onClick={checkAvailability}
                  block
                >
                  Check Availability
                </Button>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Selected Services</h3>
                <List
                  dataSource={items}
                  renderItem={item => (
                    <List.Item>
                      <div className="flex justify-between items-center w-full">
                        <span>{item.name}</span>
                        <Tag color="blue">${item.price} × {item.quantity}</Tag>
                      </div>
                    </List.Item>
                  )}
                />
                <div className="mt-4 p-3 bg-gray-50 rounded">
                  <p className="font-semibold">
                    Total Duration: {getTotalDuration()} minutes
                  </p>
                </div>
              </div>

              {loading && (
                <div className="text-center">
                  <Spin size="large" />
                  <p className="mt-2">Checking availability...</p>
                </div>
              )}

              {availability && (
                <List
                  bordered
                  dataSource={availability}
                  renderItem={result => {
                    const service = items.find(i => i._id === result.serviceId)
                    return (
                      <List.Item>
                        <div className="flex justify-between w-full">
                          <span>{service?.name || 'Unknown Service'}</span>
                          {result.available ? (
                            <Tag color="green">Available</Tag>
                          ) : (
                            <Tag color="red">{result.reason}</Tag>
                          )}
                        </div>
                      </List.Item>
                    )
                  }}
                />
              )}

              {availability && (
                <Alert
                  message={isSlotAvailable ? 'Slot Available' : 'Slot Not Available'}
                  description={
                    isSlotAvailable 
                      ? 'This time slot is available for all your selected services.'
                      : 'One or more services are unavailable (see details above).'
                  }
                  type={isSlotAvailable ? 'success' : 'error'}
                  showIcon
                />
              )}

              {isSlotAvailable && (
                <Button
                  type="primary"
                  size="large"
                  icon={<ArrowRightOutlined />}
                  onClick={handleSlotSelect}
                  block
                >
                  Continue to Details
                </Button>
              )}
            </div>
          </div>
        </Card>
      </Content>
    </Layout>
  )
}

export default SlotSelectionPage
