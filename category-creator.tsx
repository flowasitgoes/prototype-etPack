"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, X } from 'lucide-react'

interface CreatedItem {
  id: string
  category: string
  number: number
  timestamp: string
}

export default function Component() {
  const [categoryCounts, setCategoryCounts] = useState({
    抽袋: 0,
    印刷: 0,
    貼合: 0,
    分條: 0,
    裁袋: 0
  })
  
  const [createdItems, setCreatedItems] = useState<CreatedItem[]>([])

  const categories = ['抽袋', '印刷', '貼合', '分條', '裁袋'] as const

  const createItem = (category: keyof typeof categoryCounts) => {
    const newCount = categoryCounts[category] + 1
    
    // 更新類別計數
    setCategoryCounts(prev => ({
      ...prev,
      [category]: newCount
    }))

    // 創建新項目
    const now = new Date()
    // 設定為台灣時區 (UTC+8)
    const taiwanTime = new Date(now.getTime() + (8 * 60 * 60 * 1000))
    const timestamp = taiwanTime.toISOString().slice(11, 19) // 取得 HH:MM:SS 格式
    const date = taiwanTime.toISOString().slice(0, 10) // 取得 YYYY-MM-DD 格式
    
    const newItem: CreatedItem = {
      id: `${category}${newCount}-${Date.now()}`,
      category,
      number: newCount,
      timestamp: `${date} ${timestamp}`
    }

    setCreatedItems(prev => [...prev, newItem])
  }

  const removeItem = (itemToRemove: CreatedItem) => {
    // 從創建項目列表中移除該項目
    const updatedItems = createdItems.filter(item => item.id !== itemToRemove.id)
    
    // 重新編號同類別的項目
    const reNumberedItems = updatedItems.map(item => {
      if (item.category === itemToRemove.category) {
        // 計算該項目在同類別中的新編號
        const sameCategory = updatedItems.filter(i => 
          i.category === item.category && 
          updatedItems.indexOf(i) <= updatedItems.indexOf(item)
        )
        return {
          ...item,
          number: sameCategory.length
        }
      }
      return item
    })
    
    // 更新類別計數
    const newCategoryCount = reNumberedItems.filter(item => 
      item.category === itemToRemove.category
    ).length
    
    setCategoryCounts(prev => ({
      ...prev,
      [itemToRemove.category]: newCategoryCount
    }))
    
    setCreatedItems(reNumberedItems)
  }

  const clearAll = () => {
    setCategoryCounts({
      抽袋: 0,
      印刷: 0,
      貼合: 0,
      分條: 0,
      裁袋: 0
    })
    setCreatedItems([])
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">生產流程管理器</h1>
        <p className="text-muted-foreground">點擊 + 按鈕來創建新的生產任務</p>
      </div>

      {/* 生產流程創建區域 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>生產流程</CardTitle>
          <Button onClick={clearAll} variant="destructive" size="sm">
            清除全部
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4">
            {categories.map((category) => (
              <div key={category} className="text-center space-y-3">
                <div className="text-2xl font-bold text-primary">{category}</div>
                <div className="text-sm text-muted-foreground">
                  當前數量: {categoryCounts[category]}
                </div>
                <Button
                  onClick={() => createItem(category)}
                  size="lg"
                  className="w-full"
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  創建 {category}
                </Button>
              </div>
            ))}
          </div>
          {/* 新增：實體視覺化區域 */}
          <div className="mt-6 p-4 bg-muted/30 rounded-lg">
            <h3 className="text-lg font-semibold mb-4 text-center">實體視覺化</h3>
            <div className="grid grid-cols-5 gap-4">
              {categories.map((category) => (
                <div key={category} className="text-center space-y-3">
                  <div className="text-sm font-medium text-muted-foreground">{category}</div>
                  <div className="flex flex-wrap justify-center gap-2 min-h-[40px] items-center">
                    {Array.from({ length: categoryCounts[category] }, (_, index) => (
                      <div
                        key={index}
                        className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold"
                      >
                        {index + 1}
                      </div>
                    ))}
                    {categoryCounts[category] === 0 && (
                      <div className="text-xs text-muted-foreground">無實體</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 生產任務列表顯示區域 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>生產任務列表</CardTitle>
          <div className="text-sm text-muted-foreground">
            總計: {createdItems.length} 個項目
          </div>
        </CardHeader>
        <CardContent>
          {createdItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              還沒有創建任何生產任務，點擊上方的 + 按鈕開始創建
            </div>
          ) : (
            <div className="space-y-2">
              {createdItems.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div className="text-lg font-semibold">
                      {item.category}{item.number}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-sm text-muted-foreground font-mono">
                      {item.timestamp}
                    </div>
                    <Button
                      onClick={() => removeItem(item)}
                      size="sm"
                      variant="destructive"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 統計信息 */}
      <Card>
        <CardHeader>
          <CardTitle>統計信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4 text-center">
            {categories.map((category) => (
              <div key={category} className="space-y-1">
                <div className="text-sm text-muted-foreground">類別 {category}</div>
                <div className="text-2xl font-bold text-primary">
                  {categoryCounts[category]}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
