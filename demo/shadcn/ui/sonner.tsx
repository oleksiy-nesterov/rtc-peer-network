import { Toaster as Sonner, ToasterProps } from "sonner"
import { useThemeMode } from "../../providers/ThemeModeProvider"

const Toaster = ({ ...props }: ToasterProps) => {
  const { mode = "system" } = useThemeMode()

  return (
    <Sonner
      theme={mode}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
