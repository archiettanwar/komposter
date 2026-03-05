"use client"

import { useState, useCallback, useRef } from "react"
import { Camera, Upload, X, CheckCircle2, Scale } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function SubmissionCard() {
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [weight, setWeight] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return
    setFileName(file.name)
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const clearPreview = useCallback(() => {
    setPreview(null)
    setFileName(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!preview || !weight || !fileInputRef.current?.files?.[0]) return
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('image', fileInputRef.current.files[0])
      formData.append('weight_kg', weight)
      // Mock user_id for now - in a real app this would come from auth context
      formData.append('user_id', 'a3b8d1b6-0b3b-4b1a-9c1a-1a2b3c4d5e6f')

      const response = await fetch('http://localhost:3001/api/compost/submit', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to submit')
      }

      setIsSubmitting(false)
      setIsSubmitted(true)

      setTimeout(() => {
        setIsSubmitted(false)
        setPreview(null)
        setFileName(null)
        setWeight("")
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }
      }, 2500)
    } catch (error) {
      console.error('Submission error:', error)
      setIsSubmitting(false)
      alert('Failed to submit compost. Please check if the backend is running.')
    }
  }, [preview, weight])

  return (
    <Card className="overflow-hidden border-border shadow-sm">
      <CardHeader className="border-b border-border bg-card pb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Camera className="size-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base" style={{ fontFamily: 'var(--font-heading)' }}>
              Submit Proof
            </CardTitle>
            <CardDescription className="text-xs">
              Upload a photo and log your compost weight
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 pt-6">
        {/* Photo Upload Zone */}
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">
            Compost Photo
          </label>
          {preview ? (
            <div className="relative overflow-hidden rounded-xl border border-border">
              <img
                src={preview}
                alt="Compost preview"
                className="h-48 w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-foreground/60 px-3 py-2 backdrop-blur-sm">
                <span className="max-w-[200px] truncate text-xs font-medium text-primary-foreground">
                  {fileName}
                </span>
                <button
                  onClick={clearPreview}
                  className="flex size-6 items-center justify-center rounded-full bg-primary-foreground/20 text-primary-foreground transition-colors hover:bg-primary-foreground/30"
                  aria-label="Remove photo"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  fileInputRef.current?.click()
                }
              }}
              suppressHydrationWarning
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-10 transition-all ${isDragging
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/50 hover:border-primary/50 hover:bg-accent/50"
                }`}
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-accent">
                <Upload className="size-5 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  Drop your photo here
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  or click to browse. JPG, PNG up to 10MB
                </p>
              </div>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
            }}
          />
        </div>

        {/* Weight Input */}
        <div>
          <label htmlFor="weight-input" className="mb-2 block text-sm font-medium text-foreground">
            Compost Weight
          </label>
          <div className="relative">
            <Scale className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="weight-input"
              type="number"
              min="0.1"
              step="0.1"
              placeholder="0.0"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="h-11 pl-9 pr-12 text-base"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
              kg
            </span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Estimate the weight of your compost contribution
          </p>
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={!preview || !weight || isSubmitting || isSubmitted}
          className="h-11 w-full text-sm font-semibold shadow-sm transition-all"
          size="lg"
        >
          {isSubmitted ? (
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4" />
              Submitted Successfully
            </span>
          ) : isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Verifying...
            </span>
          ) : (
            "Submit to Verify"
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
