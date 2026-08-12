import * as React from 'react'

import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'

type FieldProps = {
  id: string
  label: string
  required?: boolean
  hint?: string
  className?: string
  children: (props: {
    id: string
    'aria-describedby'?: string
    'aria-required'?: boolean
  }) => React.ReactNode
}

/**
 * Agrupa rótulo, controle e texto de ajuda, ligando-os por id
 * para leitores de tela (label htmlFor + aria-describedby).
 */
function Field({ id, label, required, hint, className, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {required && (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children({
        id,
        'aria-describedby': hintId,
        'aria-required': required,
      })}
      {hint && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

export { Field }
