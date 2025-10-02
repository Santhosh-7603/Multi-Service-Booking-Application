import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, Card, Form, Input, Button, App } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useAuth } from '../../context/AuthContext'

const { Content } = Layout

const AdminLoginPage = () => {

  const { notification } = App.useApp() 

  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      const result = await login(values.username, values.password)
      
      if (result.success) {
        notification.success({
          message: 'Login Successful',
          description: 'Welcome to Admin Dashboard'
        })
        navigate('/admin/services')
      } else {
        notification.error({
          message: 'Login Failed',
          description: result.error || 'Invalid credentials'
        })
      }
    } catch (error) {
      notification.error({
        message: 'Login Failed',
        description: 'An error occurred during login'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout className="min-h-screen bg-gray-50">
      <Content className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md shadow-lg">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Admin Login</h1>
            <p className="text-gray-600">Access the admin dashboard</p>
          </div>

          <Form
            name="login"
            onFinish={handleSubmit}
            layout="vertical"
          >
            <Form.Item
              label="Username"
              name="username"
              rules={[
                { required: true, message: 'Please enter your username' }
              ]}
            >
              <Input 
                prefix={<UserOutlined />} 
                size="large" 
                placeholder="Enter username" 
              />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[
                { required: true, message: 'Please enter your password' }
              ]}
            >
              <Input.Password 
                prefix={<LockOutlined />} 
                size="large" 
                placeholder="Enter password" 
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                block
              >
                Sign In
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Content>
    </Layout>
  )
}

export default AdminLoginPage