import React, { useEffect, useState } from 'react'

const EditorPage: React.FC = () => {
  const [currentFile, setCurrentFile] = useState<string | null>(null)
  const [iconFixStatus, setIconFixStatus] = useState<string>('')

  const handleSaveAs = async () => {
    const defaultPath = 'untitled.clawlab'
    const filePath = await window.electron.ipcRenderer.invoke('dialog:save', defaultPath)
    if (filePath) {
      const data = { version: '1.0.0' }
      window.electron.ipcRenderer.send('project:save', {
        project: data,
        filePath
      })
      setCurrentFile(filePath)
    }
  }

  const handleOpenProject = async (filePath: string) => {
    try {
      // 这里应该实现读取文件的逻辑
      console.log('打开工程文件:', filePath)
      setCurrentFile(filePath)
      // 实际项目中，这里应该读取文件内容并加载到编辑器中
    } catch (error) {
      console.error('打开文件失败:', error)
    }
  }

  const handleFixIcons = async () => {
    try {
      setIconFixStatus('正在修复图标...')
      const result = await window.api.fixIcons()
      setIconFixStatus(result.message)

      if (result.success) {
        setTimeout(() => setIconFixStatus(''), 3000)
      }
    } catch (error) {
      setIconFixStatus(`修复失败: ${error}`)
      setTimeout(() => setIconFixStatus(''), 5000)
    }
  }

  useEffect(() => {
    // 监听文件打开事件
    const handleFileOpen = (filePath: string) => {
      handleOpenProject(filePath)
    }

    // 注册事件监听器
    window.api.onOpenProject(handleFileOpen)

    // 清理函数
    return () => {
      window.api.removeOpenProjectListener(handleFileOpen)
    }
  }, [])

  return (
    <div>
      <div style={{ padding: '20px' }}>
        <h2>ClawLab 编辑器</h2>
        {currentFile && <p>当前文件: {currentFile}</p>}
        <div style={{ marginBottom: '10px' }}>
          <button onClick={handleSaveAs} style={{ marginRight: '10px' }}>
            另存为 .clawlab
          </button>
          <button onClick={handleFixIcons}>修复文件图标</button>
        </div>
        {iconFixStatus && (
          <div
            style={{
              padding: '10px',
              backgroundColor: iconFixStatus.includes('失败') ? '#ffebee' : '#e8f5e8',
              color: iconFixStatus.includes('失败') ? '#c62828' : '#2e7d32',
              borderRadius: '4px',
              marginTop: '10px'
            }}
          >
            {iconFixStatus}
          </div>
        )}
      </div>
    </div>
  )
}

export default React.memo(EditorPage)
