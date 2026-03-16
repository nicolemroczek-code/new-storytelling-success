import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface EditableFieldProps {
  value: string
  onChange: (value: string) => void
  className?: string
  multiline?: boolean
}

export function EditableField({
  value,
  onChange,
  className,
  multiline = false,
}: EditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    setEditValue(value)
  }, [value])

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      if ('setSelectionRange' in inputRef.current) {
        const len = editValue.length
        inputRef.current.setSelectionRange(len, len)
      }
    }
  }, [isEditing, editValue])

  const handleSave = () => {
    onChange(editValue)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault()
      handleSave()
    }
    if (e.key === 'Escape') {
      setEditValue(value)
      setIsEditing(false)
    }
  }

  if (isEditing) {
    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          className={cn(
            'w-full p-2 border rounded-md resize-none min-h-[100px]',
            'focus:outline-none focus:ring-2 focus:ring-primary',
            className
          )}
        />
      )
    }

    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type="text"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={cn(
          'w-full p-2 border rounded-md',
          'focus:outline-none focus:ring-2 focus:ring-primary',
          className
        )}
      />
    )
  }

  return (
    <div
      onClick={() => setIsEditing(true)}
      className={cn(
        'cursor-pointer p-2 rounded-md transition-colors',
        'hover:bg-muted/50',
        className
      )}
    >
      {value || <span className="text-muted-foreground italic">Click to edit</span>}
    </div>
  )
}
