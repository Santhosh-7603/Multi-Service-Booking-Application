import React, { useState } from 'react'
import { Upload, message } from 'antd'
import { InboxOutlined } from '@ant-design/icons'
import axios from 'axios'

const { Dragger } = Upload

const CloudinaryUpload = ({ onUpload }) => {
  const [fileList, setFileList] = useState([])

  const handleChange = (info) => {
    let newFileList = [...info.fileList]
    setFileList(newFileList)
  }

  const customUpload = async ({ file, onSuccess, onError }) => {
    const formData = new FormData()
    formData.append('file', file)
    const preset = import.meta.env.VITE_CLOUDINARY_PRESET_NAME
    const pname = import.meta.env.VITE_CLOUDINARY_NAME
    console.log(preset, pname, "s;ldkfjaslkf");
    
    formData.append('upload_preset', preset) 

    try {
      const res = await axios.post(
        `https://api.cloudinary.com/v1_1/${pname}/image/upload`, 
        formData
      )
      onSuccess(res.data, file)
      if (onUpload) onUpload(res.data.url) 
      message.success(`${file.name} uploaded successfully!`)
    } catch (err) {
      onError(err)
      message.error(`${file.name} upload failed.`)
    }
  }

  return (
    <Dragger
      name="file"
      multiple={false}
      fileList={fileList}
      onChange={handleChange}
      customRequest={customUpload}
      accept="image/*"
    >
      <p className="ant-upload-drag-icon">
        <InboxOutlined />
      </p>
      <p className="ant-upload-text">Click or drag file to upload</p>
      <p className="ant-upload-hint">Supports single image upload</p>
    </Dragger>
  )
}

export default CloudinaryUpload
