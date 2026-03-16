import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface EditableBulletListProps {
  items: string[]
  onChange: (items: string[]) => void
}

export function EditableBulletList({ items, onChange }: EditableBulletListProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingIndex !== null && inputRef.current) {
      inputRef.current.focus()
      const len = editValue.length
      inputRef.current.setSelectionRange(len, len)
    }
  }, [editingIndex, editValue])

  const startEditing = (index: number) => {
    setEditingIndex(index)
    setEditValue(items[index])
  }

  const handleSave = () => {
    if (editingIndex !== null) {
      const newItems = [...items]
      newItems[editingIndex] = editValue
      onChange(newItems)
      setEditingIndex(null)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    }
    if (e.key === 'Escape') {
      setEditingIndex(null)
    }
  }

  return (
    <ul className="space-y-2 list-none pl-0">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-2">
          <span className="text-muted-foreground mt-2 flex-shrink-0">•</span>
          {editingIndex === index ? (
            <input
              ref={inputRef}
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              className={cn(
                'flex-1 p-2 border rounded-md',
                'focus:outline-none focus:ring-2 focus:ring-primary'
              )}
            />
          ) : (
            <div
              onClick={() => startEditing(index)}
              className={cn(
                'flex-1 cursor-pointer p-2 rounded-md transition-colors',
                'hover:bg-muted/50'
              )}
            >
              {item || (
                <span className="text-muted-foreground italic">Click to edit</span>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
